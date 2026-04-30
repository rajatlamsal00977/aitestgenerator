# System patterns

## High-level flow

```mermaid
flowchart LR
  UI[Nextjs]
  API[FastAPI]
  Oll[Ollama]
  SB[Supabase]
  UI --> API
  API --> Oll
  API --> SB
```

## Frontend ([`frontend/`](../frontend/))

- **App Router**: `app/page.tsx` (home), `app/results/page.tsx` (session results), `app/history/page.tsx`, `app/history/[id]/page.tsx`.
- **State**: latest generation stored in `sessionStorage` under key defined in [`frontend/services/api.ts`](../frontend/services/api.ts) (`STORAGE_KEY`) for results flow.
- **API base**: `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8000`).
- **Components**: `NavHeader`, `TestCaseCard` (expand/collapse, inline edit, fetch script per card).

## Backend ([`backend/`](../backend/))

- **Entry**: [`main.py`](../backend/main.py) — mounts routers, CORS from `CORS_ORIGINS`.
- **Routes**: `routes/generate.py`, `history.py`, `script.py`, `validate.py`, `health.py`.
- **AI**: [`services/ollama_service.py`](../backend/services/ollama_service.py) — chat with `format: json` where applicable; JSON repair path on parse failure; prompts loaded via [`ai/prompts.py`](../backend/ai/prompts.py) from [`prompts/`](../prompts/) or `PROMPTS_DIR`.
- **Persistence**: [`services/history_service.py`](../backend/services/history_service.py) — `generation_batches` table.
- **RAG**: [`services/rag_service.py`](../backend/services/rag_service.py) — embed text via Ollama `/api/embeddings`, query `match_test_chunks` RPC; chunks written after persisted generates.

## Data model ([`database/schema.sql`](../database/schema.sql))

- `generation_batches`: `input_text`, `test_cases` (jsonb), timestamps.
- `test_case_chunks`: `batch_id`, `content`, `embedding vector(768)` — aligned with default `nomic-embed-text` dimensions.

## Security patterns

- Supabase **service role** only on the server (`SUPABASE_SERVICE_KEY`); never expose to the browser.
- No secrets in Next.js except public anon URL keys when Auth is added.

## Conventions

- Python 3.9-compatible typing in backend (`Optional`, `List`, etc.).
- Pydantic models in [`backend/models/schemas.py`](../backend/models/schemas.py) for request/response contracts.
