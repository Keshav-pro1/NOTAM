import hashlib
import time
from pathlib import Path
from sentence_transformers import SentenceTransformer
import chromadb

from src.config import (
    CHROMA_DIR, CHUNK_OVERLAP, CHUNK_SIZE,
    COLLECTION_NAME, TOP_K, NOTAM_BATCH_SIZE,
)
from src.notam_processor import build_enriched_document, decode_notams_batch
from src.pdf_loader import chunk_text, extract_text_from_pdf, split_into_notams

# Loads once at startup — ~90MB download on first run
_embedder = SentenceTransformer("all-MiniLM-L6-v2")


class NotamVectorStore:
    def __init__(self):
        self.client = chromadb.PersistentClient(path=str(CHROMA_DIR))
        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )

    def _embed(self, texts: list[str]) -> list[list[float]]:
        # Replaces ollama.embed — same interface, local inference
        return _embedder.encode(texts, convert_to_numpy=True).tolist()

    def _doc_id(self, source: str, index: int) -> str:
        return hashlib.md5(f"{source}:{index}".encode()).hexdigest()

    def ingest_pdf(self, pdf_path: Path, progress_callback=None) -> dict:
        raw_text = extract_text_from_pdf(pdf_path)
        if not raw_text.strip():
            raise ValueError(f"No text extracted from {pdf_path.name}")

        notams = split_into_notams(raw_text)
        is_fallback = not notams
        if is_fallback:
            notams = chunk_text(raw_text, chunk_size=1500, overlap=200)

        documents, metadatas, ids = [], [], []

        # Decode NOTAMs in batches — 1 Groq call per batch instead of per NOTAM.
        # A short sleep between batches keeps us under Groq's tokens-per-minute
        # limit; decode_notams_batch also retries automatically on 429s.
        for batch_start in range(0, len(notams), NOTAM_BATCH_SIZE):
            batch = notams[batch_start:batch_start + NOTAM_BATCH_SIZE]

            if progress_callback:
                progress_callback(
                    batch_start + len(batch), len(notams),
                    f"Decoding NOTAMs {batch_start + 1}-{batch_start + len(batch)}/{len(notams)}..."
                )

            summaries = decode_notams_batch(batch)
            time.sleep(2)  # stay under Groq's tokens-per-minute limit

            for offset, (notam, simplified) in enumerate(zip(batch, summaries)):
                i = batch_start + offset
                enriched = build_enriched_document(notam, simplified)
                chunks = chunk_text(enriched, CHUNK_SIZE, CHUNK_OVERLAP) if is_fallback else [enriched]

                for j, chunk in enumerate(chunks):
                    doc_id = self._doc_id(f"{pdf_path.name}:{i}", j)
                    documents.append(chunk)
                    metadatas.append({
                        "source": pdf_path.name,
                        "notam_index": i,
                        "chunk_index": j,
                    })
                    ids.append(doc_id)

        existing = self.collection.get(where={"source": pdf_path.name}, include=[])
        if existing["ids"]:
            self.collection.delete(ids=existing["ids"])

        if progress_callback:
            progress_callback(len(notams), len(notams), "Embedding and storing...")

        embeddings = self._embed(documents)
        self.collection.upsert(
            documents=documents,
            embeddings=embeddings,
            metadatas=metadatas,
            ids=ids,
        )

        return {
            "filename": pdf_path.name,
            "notams_found": len(notams),
            "chunks_stored": len(documents),
        }

    def search(self, query: str, top_k: int = TOP_K) -> list[dict]:
        if self.collection.count() == 0:
            return []
        query_embedding = self._embed([query])[0]
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, self.collection.count()),
            include=["documents", "metadatas", "distances"],
        )
        hits = []
        for doc, meta, dist in zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0],
        ):
            hits.append({
                "text": doc,
                "source": meta["source"],
                "notam_index": meta["notam_index"],
                "relevance": round(1 - dist, 3),
            })
        return hits

    def list_sources(self) -> list[str]:
        if self.collection.count() == 0:
            return []
        all_meta = self.collection.get(include=["metadatas"])["metadatas"]
        return sorted({m["source"] for m in all_meta})

    def clear(self):
        self.client.delete_collection(COLLECTION_NAME)
        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )

    def count(self) -> int:
        return self.collection.count()