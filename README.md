# AI QA Test Case Generator

Full-stack app: **Next.js** (Tailwind) + **FastAPI** + **Ollama** + **Supabase** (PostgreSQL + **pgvector** for RAG).

## Prerequisites

- [Ollama](https://ollama.com) running locally or reachable from the API (e.g. `http://localhost:11434`).
- Models (adjust names in env to match your setup):

  ```bash
  ollama pull llama3.2
  ollama pull nomic-embed-text
  ```

- A [Supabase](https://supabase.com) project. In the SQL editor, run [`database/schema.sql`](database/schema.sql) (enables `vector`, tables, and `match_test_chunks` RPC).

## Local development

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Set SUPABASE_URL and SUPABASE_SERVICE_KEY (Settings → API → service_role)
uvicorn main:app --reload --port 8000
```

Health: `GET http://localhost:8000/health` (database shows `connected` when Supabase env is valid).

### Frontend

```bash
cd frontend
cp .env.local.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API (summary)

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/generate-testcases` | Body: `{ "input_text", "persist"?: bool }` → structured `test_cases`, optional `batch_id` |
| `GET` | `/history` | Query `q` optional → saved batches |
| `GET` | `/history/{id}` | One batch |
| `POST` | `/generate-script` | Body: `{ "test_case": {...} }` → Python pytest + Selenium template |
| `POST` | `/validate-testcases` | Body: `{ "test_cases": [...] }` → `issues`, `suggestions` |

RAG runs when `RAG_ENABLED=true`, Supabase is configured, and `match_test_chunks` exists. After a **persisted** generation, embeddings are stored for future retrieval.

## Deployment

### Frontend (Vercel)

1. Import this repo in Vercel.
2. Set **Root Directory** to `frontend`.
3. Environment: `NEXT_PUBLIC_API_URL=https://your-api-host` (public URL of the FastAPI service).

### Backend (Railway, Render, Fly.io, etc.)

Build the Docker image from the **repository root** (includes `prompts/`):

```bash
docker build -t ai-qa-api .
docker run -p 8000:8000 --env-file backend/.env ai-qa-api
```

Set the same variables as `backend/.env.example`, plus:

- `CORS_ORIGINS` — include your Vercel domain (comma-separated).
- For hosted Ollama, set `OLLAMA_BASE_URL` to that service URL (must be reachable from the API container).

### Supabase Auth (optional)

The PRD targets Supabase Auth. This repo documents `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in [`frontend/.env.local.example`](frontend/.env.local.example); wire `@supabase/ssr` and protect routes when you are ready to enforce login.

## Performance

Sub-second responses depend on model size and hardware; the PRD’s “&lt; 3s” target is best-effort for small models on CPU/GPU.

## Project layout

- `frontend/` — Next.js App Router UI  
- `backend/` — FastAPI app (`main.py`, `routes/`, `services/`, `ai/`, `models/`)  
- `prompts/` — LLM prompt templates  
- `database/schema.sql` — Supabase / Postgres schema  
- [`memory-bank/`](memory-bank/) — project context for agents and humans (read `projectbrief.md` first)  
