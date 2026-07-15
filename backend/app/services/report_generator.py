"""
Renders a DocumentationSections object into downloadable PDF, DOCX, or
Markdown files, saved under generated_docs/<session_id>/.
"""
from pathlib import Path
from docx import Document
from docx.shared import Pt
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak

from app.config import settings
from app.models.schemas import DocumentationSections

SECTION_TITLES = {
    "project_overview": "Project Overview",
    "summary": "Summary",
    "function_documentation": "Function Documentation",
    "class_documentation": "Class Documentation",
    "variables": "Variables",
    "libraries_used": "Libraries Used",
    "algorithm_explanation": "Algorithm Explanation",
    "time_complexity": "Time Complexity",
    "space_complexity": "Space Complexity",
    "best_practices": "Best Practices",
    "ai_suggestions": "AI Suggestions",
}


def _out_dir(session_id: str) -> Path:
    d = settings.generated_docs_dir / session_id
    d.mkdir(parents=True, exist_ok=True)
    return d


def to_markdown(doc: DocumentationSections, session_id: str) -> Path:
    lines = ["# CodeDoc AI - Generated Documentation\n"]
    for key, title in SECTION_TITLES.items():
        lines.append(f"## {title}\n")
        lines.append(f"{getattr(doc, key)}\n")
    path = _out_dir(session_id) / "documentation.md"
    path.write_text("\n".join(lines), encoding="utf-8")
    return path


def to_docx(doc: DocumentationSections, session_id: str) -> Path:
    document = Document()
    title = document.add_heading("CodeDoc AI - Generated Documentation", level=0)

    for key, section_title in SECTION_TITLES.items():
        document.add_heading(section_title, level=1)
        body = document.add_paragraph(getattr(doc, key))
        body.style.font.size = Pt(11)

    path = _out_dir(session_id) / "documentation.docx"
    document.save(str(path))
    return path


def to_pdf(doc: DocumentationSections, session_id: str) -> Path:
    path = _out_dir(session_id) / "documentation.pdf"
    styles = getSampleStyleSheet()
    heading_style = ParagraphStyle(
        "SectionHeading", parent=styles["Heading1"], textColor=HexColor("#1F2937"),
        spaceAfter=10,
    )
    body_style = ParagraphStyle("Body", parent=styles["BodyText"], leading=16, spaceAfter=14)

    pdf = SimpleDocTemplate(str(path), pagesize=A4,
                             leftMargin=2 * cm, rightMargin=2 * cm,
                             topMargin=2 * cm, bottomMargin=2 * cm)
    story = [Paragraph("CodeDoc AI - Generated Documentation", styles["Title"]), Spacer(1, 20)]

    for key, section_title in SECTION_TITLES.items():
        story.append(Paragraph(section_title, heading_style))
        content = getattr(doc, key).replace("\n", "<br/>")
        story.append(Paragraph(content, body_style))
        story.append(Spacer(1, 8))

    pdf.build(story)
    return path


def generate_report(doc: DocumentationSections, session_id: str, fmt: str) -> Path:
    fmt = fmt.lower()
    if fmt == "md":
        return to_markdown(doc, session_id)
    if fmt == "docx":
        return to_docx(doc, session_id)
    if fmt == "pdf":
        return to_pdf(doc, session_id)
    raise ValueError(f"Unsupported format: {fmt}")
