"""
Builds a lightweight call/dependency graph from the functions detected by
code_analyzer, plus a Mermaid flowchart describing overall program flow.

This is a heuristic, not a full call-graph analyzer: for Python files we use
`ast` to detect actual call expressions inside each function body, which
gives a reasonably accurate picture for simple-to-moderate codebases.
"""
import ast
from typing import List, Dict
from app.models.schemas import GraphNode, GraphEdge, DependencyGraph, FlowchartResponse
from app.services.groq_client import chat_completion


def build_dependency_graph(python_sources: Dict[str, str]) -> DependencyGraph:
    nodes: Dict[str, GraphNode] = {}
    edges: List[GraphEdge] = []

    for filename, text in python_sources.items():
        try:
            tree = ast.parse(text)
        except SyntaxError:
            continue

        func_names = {n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
        for name in func_names:
            nodes[name] = GraphNode(id=name, label=name, type="function")

        for node in ast.walk(tree):
            if isinstance(node, ast.FunctionDef):
                caller = node.name
                for inner in ast.walk(node):
                    if isinstance(inner, ast.Call) and isinstance(inner.func, ast.Name):
                        callee = inner.func.id
                        if callee in func_names and callee != caller:
                            edges.append(GraphEdge(source=caller, target=callee))

    mermaid_lines = ["graph TD"]
    for edge in edges:
        mermaid_lines.append(f"    {edge.source}[{edge.source}] --> {edge.target}[{edge.target}]")
    if not edges:
        mermaid_lines.append("    NoData[No function call relationships detected]")

    return DependencyGraph(
        nodes=list(nodes.values()),
        edges=edges,
        mermaid="\n".join(mermaid_lines),
    )


FLOWCHART_SYSTEM_PROMPT = """You generate a Mermaid.js flowchart (graph TD syntax) \
representing the high-level execution flow of the given program, based only on the \
provided source code. Respond with ONLY the raw Mermaid code block content (no ``` \
fences, no explanation) starting with 'graph TD'. Keep it to at most 15 nodes, using \
short readable labels."""


def generate_flowchart(combined_code: str) -> FlowchartResponse:
    truncated = combined_code[:8000]
    mermaid = chat_completion(FLOWCHART_SYSTEM_PROMPT, truncated, temperature=0.2, max_tokens=800)
    mermaid = mermaid.strip().strip("`")
    if not mermaid.lower().startswith("graph"):
        mermaid = "graph TD\n    Start[Start] --> Process[Process code] --> End[End]"

    description = chat_completion(
        "Explain in 2-3 concise sentences what this program's execution flow does, "
        "based only on the code shown.",
        truncated,
        temperature=0.2,
        max_tokens=200,
    )
    return FlowchartResponse(mermaid=mermaid, description=description)
