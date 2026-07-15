"""
GET /analyze/{session_id}          -> code metrics + quality scores
GET /analyze/{session_id}/flowchart -> Mermaid flowchart of execution
GET /analyze/{session_id}/graph     -> dependency graph (nodes/edges + mermaid)
"""
from pathlib import Path
from fastapi import APIRouter, HTTPException

from app.models.schemas import AnalysisResult, FlowchartResponse, DependencyGraph
from app.services.session_manager import SessionManager
from app.services.code_analyzer import analyze_file, aggregate_analysis
from app.services.graph_generator import build_dependency_graph, generate_flowchart
from app.utils.logger import get_logger

router = APIRouter(prefix="/analyze", tags=["analyze"])
logger = get_logger(__name__)


def _require_session(session_id: str) -> SessionManager:
    session = SessionManager(session_id)
    if not session.exists():
        raise HTTPException(status_code=404, detail="Session not found. Please upload a file first.")
    return session


@router.get("/{session_id}", response_model=AnalysisResult)
async def analyze(session_id: str):
    session = _require_session(session_id)
    facts = []
    for f in session.get_files():
        text = session.get_text(f["filename"]) or ""
        facts.append(analyze_file(text, f["filename"], f["ext"]))

    if not facts:
        raise HTTPException(status_code=422, detail="No analyzable content found in this session")

    return aggregate_analysis(facts)


@router.get("/{session_id}/flowchart", response_model=FlowchartResponse)
async def flowchart(session_id: str):
    session = _require_session(session_id)
    code_files = [f for f in session.get_files() if f["ext"] in (".py", ".cpp", ".c", ".java", ".js")]
    if not code_files:
        raise HTTPException(status_code=422, detail="No source code files found to generate a flowchart from")

    combined = "\n\n".join(
        f"# FILE: {f['filename']}\n{session.get_text(f['filename'])}" for f in code_files
    )
    try:
        return generate_flowchart(combined)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get("/{session_id}/graph", response_model=DependencyGraph)
async def dependency_graph(session_id: str):
    session = _require_session(session_id)
    python_files = {
        f["filename"]: session.get_text(f["filename"]) or ""
        for f in session.get_files() if f["ext"] == ".py"
    }
    if not python_files:
        raise HTTPException(
            status_code=422,
            detail="Dependency graph currently supports Python files only. No .py files found in this session."
        )
    return build_dependency_graph(python_files)
