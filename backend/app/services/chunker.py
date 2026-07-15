"""
Splits extracted text into overlapping chunks suitable for embedding.
Uses LangChain's recursive splitter, tuned differently for code vs prose.
"""
from typing import List
from dataclasses import dataclass
from langchain.text_splitter import RecursiveCharacterTextSplitter

from app.config import settings

CODE_EXTENSIONS = {".py", ".cpp", ".c", ".java", ".js"}


@dataclass
class Chunk:
    text: str
    chunk_index: int
    filename: str


def chunk_text(text: str, filename: str, ext: str) -> List[Chunk]:
    if ext in CODE_EXTENSIONS:
        separators = ["\nclass ", "\ndef ", "\nfunction ", "\n\n", "\n", " "]
    else:
        separators = ["\n\n", "\n", ". ", " "]

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        separators=separators,
    )
    pieces = splitter.split_text(text)
    return [
        Chunk(text=piece, chunk_index=i, filename=filename)
        for i, piece in enumerate(pieces)
        if piece.strip()
    ]
