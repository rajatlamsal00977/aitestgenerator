# Product context

## Problem

QA and engineering teams spend heavy time writing and maintaining test cases from requirements. They also need automation-oriented output and a way to spot weak coverage without manual review only.

## Users

- QA engineers (primary)
- Developers
- Product managers (lighter usage)

## Experience goals

- **Fast loop**: paste requirement → structured cases in one flow.
- **Trust but verify**: AI validation surfaces gaps and suggestions.
- **Reuse**: save batches, search history, RAG pulls similar past knowledge into new generations.
- **Export**: take JSON/CSV/TestRail CSV and per-case Python scripts into existing tooling.

## Key behaviors

1. **Generate**: strict JSON schema (`test_cases[]` with id, title, steps, expected_result, priority, type).
2. **Validate**: returns `issues[]` and `suggestions[]`.
3. **Scripts**: one test case → one Python function template (pytest + Selenium), not a full suite runner.
4. **Persist**: optional checkbox on generate; requires Supabase configured on the API.

## Non-goals for v1 UX

- Heavy animation requirements from PRD (minimal UI is acceptable).
- Guaranteed sub-3s latency (depends on Ollama model and hardware).
