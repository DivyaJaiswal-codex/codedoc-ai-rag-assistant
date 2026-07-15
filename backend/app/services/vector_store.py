"""
Manages a per-session FAISS index plus the metadata (chunk text, filename,
chunk index) needed to map vector search hits back to source content.

Each session gets its own subfolder under vector_store/<session_id>/ with:
  - index.faiss   (the FAISS index)
  - meta.pkl      (list of chunk metadata, in the same order as vectors)
"""
import pickle
from pathlib import Path
from typing import List, Tuple
import faiss
import numpy as np

from app.config import settings
from app.services.chunker import Chunk
from app.services.embeddings import embed_texts, embed_query


class SessionVectorStore:
    def __init__(self, session_id: str):
        self.session_id = session_id
        self.dir = settings.vector_store_dir / session_id
        self.dir.mkdir(parents=True, exist_ok=True)
        self.index_path = self.dir / "index.faiss"
        self.meta_path = self.dir / "meta.pkl"
        self.index = None
        self.meta: List[dict] = []

    def build(self, chunks: List[Chunk]) -> int:
        """Embed chunks and (re)build the FAISS index, appending to any existing one."""
        texts = [c.text for c in chunks]
        vectors = embed_texts(texts)
        dim = vectors.shape[1]

        if self.index_path.exists():
            self._load()
        if self.index is None:
            self.index = faiss.IndexFlatIP(dim)

        self.index.add(vectors)
        for c in chunks:
            self.meta.append({
                "filename": c.filename,
                "chunk_index": c.chunk_index,
                "text": c.text,
            })

        self._save()
        return len(chunks)

    def search(self, query: str, top_k: int = 4) -> List[Tuple[dict, float]]:
        self._load()
        if self.index is None or self.index.ntotal == 0:
            return []
        qvec = np.expand_dims(embed_query(query), axis=0)
        scores, idxs = self.index.search(qvec, min(top_k, self.index.ntotal))
        results = []
        for score, idx in zip(scores[0], idxs[0]):
            if idx == -1:
                continue
            results.append((self.meta[idx], float(score)))
        return results

    def _save(self):
        faiss.write_index(self.index, str(self.index_path))
        with open(self.meta_path, "wb") as f:
            pickle.dump(self.meta, f)

    def _load(self):
        if self.index is not None:
            return
        if self.index_path.exists():
            self.index = faiss.read_index(str(self.index_path))
            with open(self.meta_path, "rb") as f:
                self.meta = pickle.load(f)

    def exists(self) -> bool:
        return self.index_path.exists()
