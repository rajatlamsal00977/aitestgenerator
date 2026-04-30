# Tech context

## Stack

| Layer | Technology |
|-------|------------|
| UI | Next.js (App Router), Tailwind CSS, TypeScript |
| API | FastAPI, Uvicorn, httpx, pydantic-settings |
| LLM | Ollama (`/api/chat`, `/api/embeddings`) |
| DB | Supabase-hosted PostgreSQL + pgvector |
| Prompts | Plain text files in [`prompts/`](../prompts/) |

## Repository layout

```
aitestgenerator/
├── frontend/          # Next.js
├── backend/           # FastAPI (run from this dir: uvicorn main:app)
├── prompts/           # LLM templates
├── database/          # schema.sql
├── memory-bank/       # this context pack
├── Dockerfile         # API image; build from repo root
├── render.yaml        # example Render blueprint
└── README.md
```

## Environment variables

### Backend ([`backend/.env.example`](../backend/.env.example))

- `OLLAMA_BASE_URL`, `OLLAMA_MODEL` — chat model.
- `OLLAMA_EMBEDDING_MODEL`, `EMBEDDING_DIMENSIONS` — must stay consistent with [`database/schema.sql`](../database/schema.sql) vector size (768 for `nomic-embed-text`).
- `RAG_ENABLED` — toggle retrieval augmentation.
- `CORS_ORIGINS` — comma-separated; include production frontend URL.
- `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` — required for persist, history, RAG storage/lookup.
- `PROMPTS_DIR` — optional override (Docker sets `/app/prompts`).

### Frontend ([`frontend/.env.local.example`](../frontend/.env.local.example))

- `NEXT_PUBLIC_API_URL` — backend origin for browser fetches.
- Optional placeholders for future Supabase Auth.

## Local run

1. Apply `database/schema.sql` in Supabase SQL editor.
2. `ollama pull llama3.2` and `ollama pull nomic-embed-text` (or change env + schema dimension together).
3. Backend: venv, `pip install -r requirements.txt`, `uvicorn main:app --reload --port 8000`.
4. Frontend: `npm install`, `npm run dev`.

## Deployment notes

- **Vercel**: project root directory = `frontend`; set `NEXT_PUBLIC_API_URL` to deployed API.
- **API container**: build [`Dockerfile`](../Dockerfile) from repository root so `prompts/` is included.

## Constraints

- CPU-friendly path: local Ollama; no OpenAI requirement in current codepath.
- Embedding dimension mismatch disables RAG chunk storage/retrieval for that request path.
