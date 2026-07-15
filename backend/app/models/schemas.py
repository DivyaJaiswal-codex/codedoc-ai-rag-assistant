"""
Pydantic models shared across the API.
"""
from typing import List, Optional
from pydantic import BaseModel, Field


class UploadResponse(BaseModel):
    session_id: str
    filename: str
    file_type: str
    num_chunks: int
    message: str


class ChatRequest(BaseModel):
    session_id: str
    question: str = Field(..., min_length=1)
    top_k: int = 4


class SourceChunk(BaseModel):
    filename: str
    chunk_index: int
    similarity_score: float
    snippet: str


class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceChunk]
    grounded: bool


class DocumentationRequest(BaseModel):
    session_id: str


class DocumentationSections(BaseModel):
    project_overview: str
    summary: str
    function_documentation: str
    class_documentation: str
    variables: str
    libraries_used: str
    algorithm_explanation: str
    time_complexity: str
    space_complexity: str
    best_practices: str
    ai_suggestions: str


class AnalysisResult(BaseModel):
    num_files: int
    num_functions: int
    num_classes: int
    num_imports: int
    lines_of_code: int
    cyclomatic_complexity: int
    code_quality_score: int
    readability_score: int
    maintainability_score: int
    languages: List[str]
    suggestions: List[str]


class GraphNode(BaseModel):
    id: str
    label: str
    type: str  # function | class | module


class GraphEdge(BaseModel):
    source: str
    target: str


class DependencyGraph(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]
    mermaid: str


class FlowchartResponse(BaseModel):
    mermaid: str
    description: str


class DownloadRequest(BaseModel):
    session_id: str
    format: str  # pdf | docx | md


class ErrorResponse(BaseModel):
    detail: str
