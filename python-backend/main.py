import os
import shutil
import threading
import uuid
import traceback
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from src.config import PDF_DIR
from src.rag_chain import NotamRAG

app = FastAPI(title="NOTAM Assistant API")

# In-memory job store: job_id -> {status, current, total, message, result, error}
jobs: dict[str, dict] = {}
jobs_lock = threading.Lock()


def _run_ingest_job(job_id: str, save_path: Path):
    def on_progress(current, total, message):
        with jobs_lock:
            jobs[job_id].update(status="processing", current=current, total=total, message=message)
        print(f"[{job_id}] [{current}/{total}] {message}")

    try:
        result = rag.ingest_pdf(save_path, progress_callback=on_progress)
        with jobs_lock:
            jobs[job_id].update(status="done", result=result, message="Done")
        print(f"[{job_id}] done: {result}")
    except Exception as e:
        traceback.print_exc()
        with jobs_lock:
            jobs[job_id].update(status="error", error=str(e), message=f"Error: {e}")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # React
        "http://localhost:5000",  # Node
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

rag = NotamRAG()


class QuestionRequest(BaseModel):
    question: str


@app.get("/health")
def health():
    return {
        "status": "ok",
        "chunks": rag.count(),
        "sources": rag.list_sources(),
    }


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    save_path = PDF_DIR / file.filename

    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    job_id = str(uuid.uuid4())
    with jobs_lock:
        jobs[job_id] = {
            "status": "processing",
            "current": 0,
            "total": 0,
            "message": "Starting...",
            "filename": file.filename,
            "result": None,
            "error": None,
        }

    thread = threading.Thread(target=_run_ingest_job, args=(job_id, save_path), daemon=True)
    thread.start()

    return {"job_id": job_id, "status": "processing", "filename": file.filename}


@app.get("/upload/status/{job_id}")
def upload_status(job_id: str):
    with jobs_lock:
        job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Unknown job_id")
    return {"job_id": job_id, **job}


@app.post("/ask")
def ask(body: QuestionRequest):
    if not body.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    try:
        return rag.ask(body.question)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/sources")
def sources():
    return {
        "sources": rag.list_sources(),
        "total_chunks": rag.count(),
    }


@app.delete("/clear")
def clear():
    rag.clear()
    return {"status": "cleared"}