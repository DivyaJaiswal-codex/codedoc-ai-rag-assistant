"""
Generates the full documentation report for a session by feeding the
concatenated source content (truncated to a safe size) to the Groq LLM
with a structured-output instruction, then parsing the JSON response into
DocumentationSections.
"""
import json
import re
from app.services.groq_client import chat_completion
from app.models.schemas import DocumentationSections

MAX_CONTEXT_CHARS = 12000

SYSTEM_PROMPT = """You are CodeDoc AI, an expert software documentation generator. \
Given the raw content of one or more uploaded files (code and/or documents), produce \
thorough, accurate documentation. Respond with ONLY a valid JSON object (no markdown \
fences, no preamble) with exactly these string keys:
project_overview, summary, function_documentation, class_documentation, variables, \
libraries_used, algorithm_explanation, time_complexity, space_complexity, \
best_practices, ai_suggestions.
Each value should be a well-formatted markdown string. Base everything strictly on the \
provided content; if a section does not apply (e.g. no classes), say so briefly instead \
of inventing content."""


def _extract_json(raw: str) -> dict:
    raw = raw.strip()
    raw = re.sub(r"^```(json)?|```$", "", raw, flags=re.MULTILINE).strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if match:
            return json.loads(match.group(0))
        raise


def generate_documentation(combined_text: str, filenames: list) -> DocumentationSections:
    context = combined_text[:MAX_CONTEXT_CHARS]
    user_prompt = (
        f"Files included: {', '.join(filenames)}\n\n"
        f"CONTENT:\n{context}\n\n"
        "Generate the documentation JSON now."
    )
    raw = chat_completion(SYSTEM_PROMPT, user_prompt, temperature=0.2, max_tokens=3000)
    data = _extract_json(raw)
    return DocumentationSections(**{k: str(v) for k, v in data.items()})
