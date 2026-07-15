"""
Thin wrapper around the Groq chat completion API so the rest of the app
never touches the SDK directly.
"""
from groq import Groq
from app.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)

_client = None


def get_client() -> Groq:
    global _client
    if _client is None:
        if not settings.groq_api_key:
            logger.warning("GROQ_API_KEY is not set. LLM calls will fail.")
        _client = Groq(api_key=settings.groq_api_key)
    return _client


def chat_completion(system_prompt: str, user_prompt: str, temperature: float = 0.3,
                     max_tokens: int = 2048) -> str:
    client = get_client()
    try:
        response = client.chat.completions.create(
            model=settings.groq_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=temperature,
            max_tokens=max_tokens,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.error(f"Groq API error: {e}")
        raise RuntimeError(f"AI generation failed: {e}")
