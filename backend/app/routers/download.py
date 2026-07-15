"""
POST /download
Generates (or regenerates) the documentation for a session and returns the
requested file format as a downloadable response.
"""
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.models.schemas import DownloadRequest
from app.services.session_manager import SessionManager
from app.services.doc_generator import generate_documentation
from app.services.report_generator import generate_report
from app.utils.logger import get_logger

router = APIRouter(prefix="/download", tags=["download"])
logger = get_logger(__name__)

MEDIA_TYPES = {
    "pdf": "application/pdf",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "md": "text/markdown",
}


@router.post("")
async def download(payload: DownloadRequest):
    fmt = payload.format.lower()
    if fmt not in MEDIA_TYPES:
        raise HTTPException(status_code=400, detail="format must be one of: pdf, docx, md")

    session = SessionManager(payload.session_id)
    if not session.exists():
        raise HTTPException(status_code=404, detail="Session not found. Please upload a file first.")

    texts = session.get_all_texts()
    combined = "\n\n".join(f"### FILE: {name}\n{content}" for name, content in texts.items())

    try:
        doc = generate_documentation(combined, list(texts.keys()))
        path = generate_report(doc, payload.session_id, fmt)
    except Exception as e:
        logger.error(f"Download generation failed: {e}")
        raise HTTPException(status_code=502, detail=f"Failed to generate {fmt.upper()} report: {e}")

    return FileResponse(
        path=path,
        media_type=MEDIA_TYPES[fmt],
        filename=f"codedoc_documentation.{fmt}",
    )
