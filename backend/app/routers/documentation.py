"""
POST /documentation
Generates the full structured documentation report for a session.
"""
from fastapi import APIRouter, HTTPException

from app.models.schemas import DocumentationRequest, DocumentationSections
from app.services.session_manager import SessionManager
from app.services.doc_generator import generate_documentation
from app.utils.logger import get_logger

router = APIRouter(prefix="/documentation", tags=["documentation"])
logger = get_logger(__name__)


@router.post("", response_model=DocumentationSections)
async def create_documentation(payload: DocumentationRequest):
    session = SessionManager(payload.session_id)
    if not session.exists():
        raise HTTPException(status_code=404, detail="Session not found. Please upload a file first.")

    texts = session.get_all_texts()
    combined = "\n\n".join(f"### FILE: {name}\n{content}" for name, content in texts.items())

    try:
        doc = generate_documentation(combined, list(texts.keys()))
    except Exception as e:
        logger.error(f"Documentation generation failed: {e}")
        raise HTTPException(status_code=502, detail=f"Documentation generation failed: {e}")

    return doc
