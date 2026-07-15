"""
The core Retrieval-Augmented Generation pipeline used by the /chat endpoint.

Flow:
  question -> embed -> FAISS search -> build grounded prompt -> Groq -> answer
The model is explicitly instructed to answer ONLY from the retrieved context,
and to say so plainly when the answer isn't contained in it.
"""
from typing import List
from app.services.vector_store import SessionVectorStore
from app.services.groq_client import chat_completion
from app.models.schemas import SourceChunk

SYSTEM_PROMPT = """You are CodeDoc AI, an assistant that answers questions strictly \
based on the provided document/code context. Rules:
- Only use information present in the CONTEXT section below.
- If the answer is not contained in the context, respond exactly with: \
"I could not find an answer to this in the uploaded content." Do not guess.
- When explaining code, reference function/class names exactly as they appear.
- Be concise, accurate, and well-structured. Use markdown formatting where helpful.
"""

NO_ANSWER_MARKER = "I could not find an answer to this in the uploaded content."


def answer_question(session_id: str, question: str, top_k: int = 4):
    store = SessionVectorStore(session_id)
    hits = store.search(question, top_k=top_k)

    if not hits:
        return NO_ANSWER_MARKER, [], False

    context_blocks = []
    sources: List[SourceChunk] = []
    for meta, score in hits:
        context_blocks.append(
            f"[Source: {meta['filename']} | Chunk #{meta['chunk_index']}]\n{meta['text']}"
        )
        sources.append(SourceChunk(
            filename=meta["filename"],
            chunk_index=meta["chunk_index"],
            similarity_score=round(score, 4),
            snippet=meta["text"][:220].strip() + ("..." if len(meta["text"]) > 220 else ""),
        ))

    context = "\n\n---\n\n".join(context_blocks)
    user_prompt = f"CONTEXT:\n{context}\n\nQUESTION:\n{question}\n\nANSWER:"

    answer = chat_completion(SYSTEM_PROMPT, user_prompt)
    grounded = NO_ANSWER_MARKER not in answer

    # Only surface sources when we actually used them for a grounded answer
    return answer, (sources if grounded else []), grounded
