from typing import Any, List, Optional, Union

import httpx

from config import settings
from models.schemas import TestCase
from services.db import get_supabase


async def embed_text(text: str) -> list[float]:
    url = f"{settings.ollama_base_url.rstrip('/')}/api/embeddings"
    payload = {
        "model": settings.ollama_embedding_model,
        "prompt": text[:8000],
    }
    async with httpx.AsyncClient(timeout=120.0) as client:
        r = await client.post(url, json=payload)
        r.raise_for_status()
        data = r.json()
    emb = data.get("embedding")
    if not isinstance(emb, list):
        return []
    return [float(x) for x in emb]


async def retrieve_context(input_text: str) -> Optional[str]:
    if not settings.rag_enabled:
        return None
    client = get_supabase()
    if not client:
        return None
    emb = await embed_text(input_text)
    if not emb or len(emb) != settings.embedding_dimensions:
        return None
    try:
        res = client.rpc(
            "match_test_chunks",
            {"query_embedding": emb, "match_count": 5},
        ).execute()
    except Exception:
        return None
    rows = res.data
    if not rows:
        return None
    lines: list[str] = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        sim = row.get("similarity")
        sim_s = f"{float(sim):.2f}" if sim is not None else "?"
        content = str(row.get("content", "")).strip()
        if content:
            lines.append(f"- ({sim_s}) {content}")
    if not lines:
        return None
    return "\n".join(lines)


async def store_chunks_for_batch(
    batch_id: str, test_cases: Union[List[TestCase], List[dict[str, Any]]]
) -> None:
    client = get_supabase()
    if not client:
        return
    for tc in test_cases:
        td = tc.model_dump() if isinstance(tc, TestCase) else tc
        if not isinstance(td, dict):
            continue
        tid = str(td.get("id", ""))
        title = str(td.get("title", ""))
        steps = td.get("steps") or []
        step_lines = "\n".join(str(s) for s in steps)
        content = f"{title}\n{step_lines}".strip()
        if not content:
            continue
        emb = await embed_text(content)
        if len(emb) != settings.embedding_dimensions:
            continue
        try:
            client.table("test_case_chunks").insert(
                {
                    "batch_id": batch_id,
                    "test_case_id": tid or None,
                    "content": content[:8000],
                    "embedding": emb,
                }
            ).execute()
        except Exception:
            continue
