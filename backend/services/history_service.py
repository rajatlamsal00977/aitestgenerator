from typing import Any, Dict, List, Optional

from models.schemas import HistoryItem, TestCase
from services.db import get_supabase


def save_batch(input_text: str, test_cases: List[Dict[str, Any]]) -> Optional[str]:
    client = get_supabase()
    if not client:
        return None
    res = (
        client.table("generation_batches")
        .insert({"input_text": input_text, "test_cases": test_cases})
        .execute()
    )
    if not res.data:
        return None
    row = res.data[0]
    return str(row["id"])


def get_batch(batch_id: str) -> Optional[Dict[str, Any]]:
    client = get_supabase()
    if not client:
        return None
    res = (
        client.table("generation_batches")
        .select("id, input_text, test_cases, created_at")
        .eq("id", batch_id)
        .limit(1)
        .execute()
    )
    if not res.data:
        return None
    return res.data[0]


def list_batches(search: Optional[str] = None, limit: int = 100) -> List[Dict[str, Any]]:
    client = get_supabase()
    if not client:
        return []
    q = (
        client.table("generation_batches")
        .select("id, input_text, test_cases, created_at")
        .order("created_at", desc=True)
        .limit(limit)
    )
    if search and search.strip():
        q = q.ilike("input_text", f"%{search.strip()}%")
    res = q.execute()
    return list(res.data or [])


def row_to_history_item(row: Dict[str, Any]) -> HistoryItem:
    raw_cases = row.get("test_cases") or []
    cases: List[TestCase] = []
    for i, c in enumerate(raw_cases):
        if not isinstance(c, dict):
            continue
        cases.append(
            TestCase(
                id=str(c.get("id") or f"TC{i+1:03d}"),
                title=str(c.get("title", "Untitled")),
                steps=list(c.get("steps") or []),
                expected_result=str(c.get("expected_result", "")),
                priority=_prio(c.get("priority")),
                type=_typ(c.get("type")),
            )
        )
    created = row.get("created_at")
    created_s = created if isinstance(created, str) else str(created or "")
    return HistoryItem(
        id=str(row["id"]),
        input_text=str(row.get("input_text", "")),
        test_cases=cases,
        created_at=created_s,
    )


def _prio(v: object) -> str:
    s = str(v or "Medium")
    return s if s in ("High", "Medium", "Low") else "Medium"


def _typ(v: object) -> str:
    s = str(v or "Positive")
    return s if s in ("Positive", "Negative", "Edge") else "Positive"
