"""
Tracks metadata about each upload session: which files were uploaded, their
extracted text, and derived facts. Persisted as JSON so sessions survive a
server restart (vectors already persist via FAISS on disk separately).
"""
import json
from pathlib import Path
from typing import Dict, List, Optional
from app.config import settings


class SessionManager:
    def __init__(self, session_id: str):
        self.session_id = session_id
        self.dir = settings.upload_dir / session_id
        self.meta_path = self.dir / "session_meta.json"
        self.dir.mkdir(parents=True, exist_ok=True)
        self._data = self._load()

    def _load(self) -> dict:
        if self.meta_path.exists():
            return json.loads(self.meta_path.read_text(encoding="utf-8"))
        return {"files": []}

    def _save(self):
        self.meta_path.write_text(json.dumps(self._data, indent=2), encoding="utf-8")

    def add_file(self, filename: str, ext: str, text: str, num_chunks: int):
        self._data["files"].append({
            "filename": filename,
            "ext": ext,
            "num_chunks": num_chunks,
            "char_count": len(text),
        })
        # Store extracted text alongside, separate from the small JSON meta
        text_path = self.dir / f"{filename}.extracted.txt"
        text_path.write_text(text, encoding="utf-8")
        self._save()

    def get_files(self) -> List[dict]:
        return self._data.get("files", [])

    def get_text(self, filename: str) -> Optional[str]:
        text_path = self.dir / f"{filename}.extracted.txt"
        if text_path.exists():
            return text_path.read_text(encoding="utf-8")
        return None

    def get_all_texts(self) -> Dict[str, str]:
        return {f["filename"]: self.get_text(f["filename"]) or "" for f in self.get_files()}

    def exists(self) -> bool:
        return len(self.get_files()) > 0
