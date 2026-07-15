"""
Central application configuration.
Loads settings from environment variables / .env file.
"""
import os
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    groq_api_key: str = os.getenv("GROQ_API_KEY", "")
    groq_model: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    embedding_model: str = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")

    upload_dir: Path = BASE_DIR / os.getenv("UPLOAD_DIR", "uploads")
    vector_store_dir: Path = BASE_DIR / os.getenv("VECTOR_STORE_DIR", "vector_store")
    generated_docs_dir: Path = BASE_DIR / os.getenv("GENERATED_DOCS_DIR", "generated_docs")

    chunk_size: int = int(os.getenv("CHUNK_SIZE", 1000))
    chunk_overlap: int = int(os.getenv("CHUNK_OVERLAP", 150))

    frontend_origin: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    max_upload_mb: int = int(os.getenv("MAX_UPLOAD_MB", 20))

    supported_extensions: tuple = (
        ".pdf", ".txt", ".py", ".cpp", ".c", ".java", ".js"
    )

    class Config:
        env_file = ".env"


settings = Settings()

# Ensure storage directories exist at import time
for d in (settings.upload_dir, settings.vector_store_dir, settings.generated_docs_dir):
    d.mkdir(parents=True, exist_ok=True)
