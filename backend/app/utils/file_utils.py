"""
Small helpers for file handling: validation, safe naming, session ids.
"""
import uuid
from pathlib import Path
from fastapi import UploadFile, HTTPException

from app.config import settings


def new_session_id() -> str:
    return uuid.uuid4().hex[:12]


def validate_extension(filename: str) -> str:
    ext = Path(filename).suffix.lower()
    if ext not in settings.supported_extensions:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unsupported file type '{ext}'. "
                f"Supported: {', '.join(settings.supported_extensions)}"
            ),
        )
    return ext


async def save_upload(file: UploadFile, session_dir: Path) -> Path:
    """Persist an UploadFile to disk under session_dir, enforcing size limits."""
    session_dir.mkdir(parents=True, exist_ok=True)
    dest = session_dir / file.filename

    max_bytes = settings.max_upload_mb * 1024 * 1024
    size = 0
    with open(dest, "wb") as out:
        while chunk := await file.read(1024 * 1024):
            size += len(chunk)
            if size > max_bytes:
                out.close()
                dest.unlink(missing_ok=True)
                raise HTTPException(
                    status_code=413,
                    detail=f"File exceeds max upload size of {settings.max_upload_mb}MB",
                )
            out.write(chunk)

    if size == 0:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    return dest


def language_from_extension(ext: str) -> str:
    mapping = {
        ".py": "Python",
        ".cpp": "C++",
        ".c": "C",
        ".java": "Java",
        ".js": "JavaScript",
        ".txt": "Text",
        ".pdf": "PDF",
    }
    return mapping.get(ext, "Unknown")
