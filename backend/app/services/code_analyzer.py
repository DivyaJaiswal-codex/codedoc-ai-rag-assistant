"""
Static code analysis. Uses Python's built-in `ast` module for accurate
parsing of .py files, and regex-based heuristics for C/C++/Java/JS, since
those require a full compiler front-end (tree-sitter) for perfect accuracy.

Produces the metrics shown on the Analysis tab: file/function/class counts,
lines of code, a simple cyclomatic complexity estimate, and three 0-100
"quality" scores derived from those metrics.
"""
import ast
import re
from pathlib import Path
from dataclasses import dataclass, field
from typing import List

from app.models.schemas import AnalysisResult
from app.utils.file_utils import language_from_extension

CODE_EXTS = {".py", ".cpp", ".c", ".java", ".js"}

FUNC_PATTERNS = {
    ".cpp": re.compile(r'\b[\w:<>\*&\s]+?\s+(\w+)\s*\([^;{]*\)\s*\{'),
    ".c":   re.compile(r'\b[\w\*\s]+?\s+(\w+)\s*\([^;{]*\)\s*\{'),
    ".java": re.compile(r'(?:public|private|protected|static|\s)+[\w<>\[\]]+\s+(\w+)\s*\([^;{]*\)\s*\{'),
    ".js": re.compile(r'function\s+(\w+)\s*\(|\bconst\s+(\w+)\s*=\s*\([^)]*\)\s*=>'),
}
CLASS_PATTERNS = {
    ".cpp": re.compile(r'\bclass\s+(\w+)'),
    ".c": None,
    ".java": re.compile(r'\bclass\s+(\w+)'),
    ".js": re.compile(r'\bclass\s+(\w+)'),
}
IMPORT_PATTERNS = {
    ".cpp": re.compile(r'#include\s*[<"](.+?)[>"]'),
    ".c": re.compile(r'#include\s*[<"](.+?)[>"]'),
    ".java": re.compile(r'import\s+([\w.]+);'),
    ".js": re.compile(r'(?:import\s.+?from\s+[\'"](.+?)[\'"]|require\([\'"](.+?)[\'"]\))'),
}
BRANCH_KEYWORDS = re.compile(r'\b(if|for|while|case|catch|elif|else if|\?\?|&&|\|\|)\b')


@dataclass
class FileFacts:
    filename: str
    language: str
    lines_of_code: int
    functions: List[str] = field(default_factory=list)
    classes: List[str] = field(default_factory=list)
    imports: List[str] = field(default_factory=list)
    complexity: int = 0


def analyze_python(text: str, filename: str) -> FileFacts:
    facts = FileFacts(filename=filename, language="Python",
                       lines_of_code=len([l for l in text.splitlines() if l.strip()]))
    try:
        tree = ast.parse(text)
    except SyntaxError:
        return facts

    complexity = 1
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            facts.functions.append(node.name)
        elif isinstance(node, ast.ClassDef):
            facts.classes.append(node.name)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                facts.imports.append(alias.name)
        if isinstance(node, (ast.If, ast.For, ast.While, ast.ExceptHandler,
                              ast.With, ast.Assert, ast.BoolOp)):
            complexity += 1
    facts.complexity = complexity
    return facts


def analyze_generic(text: str, filename: str, ext: str) -> FileFacts:
    language = language_from_extension(ext)
    loc = len([l for l in text.splitlines() if l.strip() and not l.strip().startswith(("//", "/*", "*"))])
    facts = FileFacts(filename=filename, language=language, lines_of_code=loc)

    func_pattern = FUNC_PATTERNS.get(ext)
    if func_pattern:
        for match in func_pattern.finditer(text):
            name = next((g for g in match.groups() if g), None)
            if name:
                facts.functions.append(name)

    class_pattern = CLASS_PATTERNS.get(ext)
    if class_pattern:
        facts.classes = class_pattern.findall(text)

    import_pattern = IMPORT_PATTERNS.get(ext)
    if import_pattern:
        for match in import_pattern.finditer(text):
            name = next((g for g in match.groups() if g), None)
            if name:
                facts.imports.append(name)

    facts.complexity = 1 + len(BRANCH_KEYWORDS.findall(text))
    return facts


def analyze_file(text: str, filename: str, ext: str) -> FileFacts:
    if ext == ".py":
        return analyze_python(text, filename)
    if ext in CODE_EXTS:
        return analyze_generic(text, filename, ext)
    # Non-code (pdf/txt) - just count lines, no functions/classes
    loc = len([l for l in text.splitlines() if l.strip()])
    return FileFacts(filename=filename, language=language_from_extension(ext), lines_of_code=loc)


def _score(value: float, good: float, bad: float) -> int:
    """Map a metric to a 0-100 score; `good` maps to 100, `bad` maps to 0."""
    if good == bad:
        return 100
    pct = (value - bad) / (good - bad)
    return max(0, min(100, round(pct * 100)))


def aggregate_analysis(all_facts: List[FileFacts]) -> AnalysisResult:
    num_files = len(all_facts)
    num_functions = sum(len(f.functions) for f in all_facts)
    num_classes = sum(len(f.classes) for f in all_facts)
    num_imports = sum(len(f.imports) for f in all_facts)
    loc = sum(f.lines_of_code for f in all_facts)
    complexity = sum(f.complexity for f in all_facts)
    languages = sorted({f.language for f in all_facts})

    avg_func_len = (loc / num_functions) if num_functions else loc
    avg_complexity_per_func = (complexity / num_functions) if num_functions else complexity

    # Heuristic scoring: smaller functions & lower complexity per function -> higher quality
    readability = _score(avg_func_len, good=15, bad=120)
    maintainability = _score(avg_complexity_per_func, good=2, bad=15)
    quality = round((readability + maintainability) / 2)

    suggestions = []
    if avg_func_len > 60:
        suggestions.append("Some functions are long — consider breaking them into smaller, single-purpose functions.")
    if avg_complexity_per_func > 8:
        suggestions.append("High branching complexity detected — simplify nested conditionals where possible.")
    if num_imports > num_files * 10:
        suggestions.append("Large number of imports — review for unused dependencies.")
    if not suggestions:
        suggestions.append("Code structure looks reasonably clean. Consider adding more docstrings/comments.")
    suggestions.append("Add or expand automated tests to cover core functions and edge cases.")
    suggestions.append("Ensure exceptions are caught with specific types rather than broad except/catch blocks.")
    suggestions.append("Review variable names for clarity (avoid single-letter names outside short loops).")
    suggestions.append("Audit for hard-coded secrets, credentials, or SQL string concatenation (security risk).")

    return AnalysisResult(
        num_files=num_files,
        num_functions=num_functions,
        num_classes=num_classes,
        num_imports=num_imports,
        lines_of_code=loc,
        cyclomatic_complexity=complexity,
        code_quality_score=quality,
        readability_score=readability,
        maintainability_score=maintainability,
        languages=languages or ["Unknown"],
        suggestions=suggestions,
    )
