"""
POST /chat
Answers a user question grounded strictly in the uploaded session's content.
"""
from fastapi import APIRouter, HTTPException

from app.models.schemas import ChatRequest, ChatResponse
from app.services.session_manager import SessionManager
from app.services.rag_pipeline import answer_question
from app.utils.logger import get_logger

router = APIRouter(prefix="/chat", tags=["chat"])
logger = get_logger(__name__)


@router.post("", response_model=ChatResponse)
async def chat(payload: ChatRequest):
    session = SessionManager(payload.session_id)
    if not session.exists():
        raise HTTPException(status_code=404, detail="Session not found. Please upload a file first.")

    try:
        answer, sources, grounded = answer_question(
            payload.session_id, payload.question, payload.top_k
        )
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))

    return ChatResponse(answer=answer, sources=sources, grounded=grounded)
