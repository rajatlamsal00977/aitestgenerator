# Progress

## What works

- **Generate test cases** from text via Ollama; strict JSON shape with repair fallback.
- **Results UI**: expandable cards, inline edits, session carry via `sessionStorage`.
- **Validate** batch via `/validate-testcases`; issues/suggestions shown on results.
- **Script** per test case via `/generate-script` + UI on each card.
- **Exports** from browser: JSON, CSV, TestRail-oriented CSV (`frontend/lib/export.ts`).
- **History**: list with search query, detail page; optional persist on generate creates `batch_id`.
- **RAG**: embedding + `match_test_chunks` when Supabase + schema RPC exist; chunks stored after persisted runs.
- **Health** endpoint reports DB connectivity.
- **Docker** image for API; **README** documents Vercel + container deploy.

## What is partial / optional

- **Supabase Auth**: env placeholders documented; not integrated into middleware or API user scoping.
- **PRD input types**: plain text is supported; **Swagger/API spec upload** not implemented as a dedicated module.
- **Python export**: per-case scripts available; **single combined suite file** export not built.
- **Performance**: sub-3s generation not guaranteed (model/hardware dependent).

## Known risks / follow-ups

- **Embedding dimension** must match DB `vector(N)` and Ollama model; change both together.
- **Supabase vector insert** from Python client: if inserts fail in your project, may need RPC or string casting (document in tech debt if hit).
- **`prd.md` in repo**: ensure file on disk stays in sync with product truth (avoid empty/outdated copy).

## Suggested verification

- Manual: home → generate → results → validate → script on one card → export JSON.
- With Supabase: persist checked → history lists row → second generate benefits from RAG after chunks exist.
