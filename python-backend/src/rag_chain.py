import os
from groq import Groq
from dotenv import load_dotenv
from src.config import CHAT_MODEL
from src.vector_store import NotamVectorStore

load_dotenv()
client = Groq(api_key=os.environ["GROQ_API_KEY"])

SYSTEM_PROMPT = """You are an aviation NOTAM assistant for Indian airspace (AAI).
You help pilots, dispatchers and ATC staff understand Notices to Airmen.

Rules:
- Answer ONLY using the NOTAM context provided below.
- If the answer is not in the context, say "I don't have that information in the uploaded NOTAMs."
- Use plain, pilot-friendly language. Decode all AAI/ICAO abbreviations in your answer.
- Always mention location (airport ICAO code), UTC dates, and operational impact.
- Cite the source file and NOTAM number for every fact you state.
- NEVER guess or hallucinate NOTAM content. Aviation safety depends on accuracy.

NOTAM Context:
{context}"""


class NotamRAG:
    def __init__(self):
        self.store = NotamVectorStore()

    def ingest_pdf(self, pdf_path, progress_callback=None) -> dict:
        return self.store.ingest_pdf(pdf_path, progress_callback)

    def ask(self, question: str) -> dict:
        hits = self.store.search(question)
        if not hits:
            return {
                "answer": "No NOTAMs have been uploaded yet. Please upload a NOTAM PDF first.",
                "sources": [],
            }

        context_parts = []
        for hit in hits:
            context_parts.append(
                f"[Source: {hit['source']}, NOTAM #{hit['notam_index'] + 1}]\n{hit['text']}"
            )
        context = "\n\n---\n\n".join(context_parts)

        response = client.chat.completions.create(
            model=CHAT_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT.format(context=context)},
                {"role": "user", "content": question},
            ],
            temperature=0.3,
            max_tokens=800,
        )

        return {
            "answer": response.choices[0].message.content.strip(),
            "sources": [
                {
                    "file": h["source"],
                    "notam": h["notam_index"] + 1,
                    "relevance": h["relevance"],
                }
                for h in hits
            ],
        }

    def list_sources(self) -> list[str]:
        return self.store.list_sources()

    def clear(self):
        self.store.clear()

    def count(self) -> int:
        return self.store.count()