# Active context

## Current focus

Memory bank initialization: establish persistent project context for future agent sessions (this change).

## Recent decisions

- **Ollama-first**: no cloud LLM key required for core flows.
- **Supabase from day one** for schema; optional persist on generate drives history + RAG chunk writes.
- **RAG**: retrieval uses `match_test_chunks`; chunks inserted only after successful persisted batches.

## Where to work next (suggested)

Pick based on product priority:

1. **PRD gaps**: API spec file upload and parsing on home flow.
2. **Auth**: wire Supabase Auth + protect routes; pass user id into `generation_batches` when schema supports it.
3. **UX**: scroll-based animations / polish if desired.
4. **Exports**: single downloadable `.py` bundling multiple generated scripts (currently per-card only).

## Files to touch for common tasks

| Task | Likely files |
|------|----------------|
| Change generation schema | `prompts/test_case_prompt.txt`, `backend/models/schemas.py`, `frontend/lib/types.ts` |
| New API route | `backend/routes/`, `backend/main.py` |
| New page | `frontend/app/...`, `frontend/services/api.ts` |
| DB change | `database/schema.sql` + Supabase migration + `history_service` / `rag_service` |

## Update discipline

After meaningful changes, update **`progress.md`** (what works / what broke) and this file (**what you are doing now**).
