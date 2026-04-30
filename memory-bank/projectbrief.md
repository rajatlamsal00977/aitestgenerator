# Project brief

## Name

AI QA Test Case Generator (and Validator)

## Purpose

Full-stack product that turns natural language (user stories, requirements, prompts) into structured QA test cases, optionally validates them with AI, generates Pytest/Selenium-style automation snippets, persists runs to Postgres, and uses RAG over past cases to improve generation.

## Source of truth

- Product requirements: [`prd.md`](../prd.md) (authoritative feature list and phases).
- Operational setup: [`README.md`](../README.md).

## In scope (implemented baseline)

- Next.js UI (generate, results, history).
- FastAPI API with Ollama for LLM + embeddings.
- Supabase Postgres + pgvector; RPC `match_test_chunks` for similarity.
- Exports: JSON, CSV, TestRail-oriented CSV; per-case Python script via API + UI.

## Out of scope / future (per PRD, not necessarily built)

- Upload API specs (Swagger/JSON) as a first-class input path.
- Full Supabase Auth–gated app (documented as optional).
- GitHub/CI integrations, Postman export, bug-report ingestion.

## Agent instruction

At the start of substantive tasks in this repo, read **all** files in `memory-bank/`, then `activeContext.md` and `progress.md` last for recency.
