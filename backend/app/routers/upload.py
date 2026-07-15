"""
POST /upload
Accepts one or more files, validates them, extracts text, chunks it,
embeds the chunks, and stores them in a per-session FAISS index.
"""
from typing import List
from fastapi import APIRouter, UploadFile, File, HTTPException, Form

from app.models.schemas import UploadResponse
from app.utils.file_utils import new_session_id, validate_extension, save_upload, language_from_extension
from app.services.file_processor import extract_text
from app.services.chunker import chunk_text
from app.services.vector_store import SessionVectorStore
from app.services.session_manager import SessionManager
from app.config import settings
from app.utils.logger import get_logger

router = APIRouter(prefix="/upload", tags=["upload"])
logger = get_logger(__name__)


@router.post("", response_model=List[UploadResponse])
async def upload_files(
    files: List[UploadFile] = File(...),
    session_id: str = Form(default=None),
):
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")

    session_id = session_id or new_session_id()
    session_dir = settings.upload_dir / session_id
    session = SessionManager(session_id)
    store = SessionVectorStore(session_id)

    responses = []
    for file in files:
        ext = validate_extension(file.filename)
        filepath = await save_upload(file, session_dir)

        try:
            text = extract_text(filepath)
        except ValueError as e:
            raise HTTPException(status_code=422, detail=str(e))

        chunks = chunk_text(text, file.filename, ext)
        if not chunks:
            raise HTTPException(status_code=422, detail=f"No usable content extracted from {file.filename}")

        num_chunks = store.build(chunks)
        session.add_file(file.filename, ext, text, num_chunks)

        responses.append(UploadResponse(
            session_id=session_id,
            filename=file.filename,
            file_type=language_from_extension(ext),
            num_chunks=num_chunks,
            message="Processed successfully. Ready for chat and documentation.",
        ))

    logger.info(f"Session {session_id}: processed {len(files)} file(s)")
    return responses
