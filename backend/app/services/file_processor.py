"""
Extracts raw text content from uploaded files (PDF, TXT, and source code files).
"""
from pathlib import Path
from pypdf import PdfReader

from app.utils.logger import get_logger

logger = get_logger(__name__)


def extract_text(filepath: Path) -> str:
    """Return plain text content of the given file, regardless of type."""
    ext = filepath.suffix.lower()

    if ext == ".pdf":
        return _extract_pdf(filepath)

    # Plain text / source code files - read directly
    try:
        return filepath.read_text(encoding="utf-8", errors="ignore")
    except Exception as e:
        logger.error(f"Failed to read {filepath}: {e}")
        raise ValueError(f"Could not read file {filepath.name}: {e}")


def _extract_pdf(filepath: Path) -> str:
    try:
        reader = PdfReader(str(filepath))
        pages_text = []
        for i, page in enumerate(reader.pages):
            text = page.extract_text() or ""
            pages_text.append(f"\n--- Page {i + 1} ---\n{text}")
        full_text = "\n".join(pages_text).strip()
        if not full_text:
            raise ValueError("No extractable text found (file may be a scanned image PDF).")
        return full_text
    except Exception as e:
        logger.error(f"PDF extraction failed for {filepath}: {e}")
        raise ValueError(f"Failed to extract text from PDF: {e}")
