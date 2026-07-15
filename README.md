# CodeDoc AI – Intelligent Code & Document Assistant using RAG

A full-stack Retrieval-Augmented Generation (RAG) web application. Upload source
code files or PDF documents and get AI-generated documentation, grounded Q&A,
code analysis, flowcharts, dependency graphs, and downloadable reports.

## Tech Stack

**Frontend:** React (Vite), Tailwind CSS, Framer Motion, React Icons, Axios, Mermaid.js
**Backend:** FastAPI, Groq API (LLM), LangChain (text splitting), Sentence-Transformers
(embeddings), FAISS (vector store), PyPDF, python-docx, ReportLab

## Project Structure

```
codedoc-ai/
├── backend/
│   ├── main.py                 # FastAPI app entrypoint
│   ├── requirements.txt
│   ├── .env.example
│   ├── app/
│   │   ├── config.py           # Settings loaded from .env
│   │   ├── models/schemas.py   # Pydantic request/response models
│   │   ├── routers/            # /upload /chat /documentation /analyze /download
│   │   ├── services/           # RAG pipeline, analyzer, doc/report generators
│   │   └── utils/               # file handling, logging
│   ├── uploads/                 # uploaded files + extracted text (per session)
│   ├── vector_store/             # FAISS indexes (per session)
│   └── generated_docs/            # exported PDF/DOCX/MD reports
├── frontend/
│   ├── src/
│   │   ├── pages/                # LandingPage, Dashboard
│   │   ├── components/            # Navbar, Hero, UploadZone, Sidebar, tabs/...
│   │   ├── context/AppContext.jsx # shared session state across tabs
│   │   ├── hooks/useUpload.js
│   │   └── api/axiosClient.js
│   └── package.json
└── README.md
```

## RAG Pipeline

```
Upload → Extract Text → Chunk Text → Generate Embeddings → Store in FAISS
                                                                  │
User Question → Embed Query → Retrieve Top-K Chunks → Build Grounded Prompt
                                                                  │
                                                        Groq LLM → Answer
                                          (with source filename + similarity score)
```

The chat system prompt strictly instructs the model to answer only from
retrieved context, and to say so explicitly when no relevant content is found.

## Getting Started

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env and set GROQ_API_KEY (get one free at https://console.groq.com)

uvicorn main:app --reload --port 8000
```

The API will be live at `http://localhost:8000` (interactive docs at `/docs`).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api/*` requests to
the FastAPI backend on port 8000 (see `vite.config.js`).

## API Endpoints

| Method | Endpoint                          | Description                                 |
|--------|------------------------------------|----------------------------------------------|
| POST   | `/upload`                          | Upload files, extract/chunk/embed/store      |
| POST   | `/chat`                            | Ask a grounded question (RAG)                |
| POST   | `/documentation`                   | Generate full structured documentation       |
| GET    | `/analyze/{session_id}`            | Code metrics & quality scores                |
| GET    | `/analyze/{session_id}/flowchart`  | Mermaid execution flowchart                  |
| GET    | `/analyze/{session_id}/graph`      | Function dependency graph (Python files)     |
| POST   | `/download`                        | Export documentation as PDF / DOCX / MD      |

## Supported File Types

`.pdf` `.txt` `.py` `.cpp` `.c` `.java` `.js` (max 20MB per file by default,
configurable via `MAX_UPLOAD_MB` in `.env`)

## Notes & Limitations

- The dependency graph currently analyzes **Python** files using `ast` for
  accurate call detection. Other languages are supported for documentation,
  chat, and general metrics via regex-based heuristics (a full tree-sitter
  grammar integration is a natural next step for deeper cross-language
  call-graph accuracy).
- Code quality/readability/maintainability scores are heuristic (based on
  average function length and branching complexity), not a formal industry
  metric like SonarQube's — intended as a helpful directional signal.
- Sessions are stored on local disk (`uploads/`, `vector_store/`,
  `generated_docs/`); for production use, swap these for object storage and a
  managed vector DB, and add auth + rate limiting.
- Set `GROQ_API_KEY` in `backend/.env` before using chat/documentation/
  flowchart features — without it, those endpoints will return an error.
