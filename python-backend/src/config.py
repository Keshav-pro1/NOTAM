from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
PDF_DIR = DATA_DIR / "pdfs"
CHROMA_DIR = DATA_DIR / "chroma_db"

CHAT_MODEL = "llama-3.1-8b-instant"   # cheaper/higher free-tier limit than 70b
NOTAM_BATCH_SIZE = 6                   # how many NOTAMs decoded per Groq call

# Local sentence-transformers — no API needed for embeddings
EMBED_MODEL = "all-MiniLM-L6-v2"

COLLECTION_NAME = "notams"
CHUNK_SIZE = 800
CHUNK_OVERLAP = 150
TOP_K = 5

PDF_DIR.mkdir(parents=True, exist_ok=True)
CHROMA_DIR.mkdir(parents=True, exist_ok=True)