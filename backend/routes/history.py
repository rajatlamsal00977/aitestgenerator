from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from models.schemas import HistoryItem, HistoryResponse
from services.history_service import get_batch, list_batches, row_to_history_item

router = APIRouter(tags=["history"])


@router.get("/history", response_model=HistoryResponse)
async def history(q: Optional[str] = Query(None, description="Filter by input text")):
    rows = list_batches(q)
    items = [row_to_history_item(r) for r in rows]
    return HistoryResponse(items=items)


@router.get("/history/{batch_id}", response_model=HistoryItem)
async def history_item(batch_id: str):
    row = get_batch(batch_id)
    if not row:
        raise HTTPException(status_code=404, detail="Batch not found")
    return row_to_history_item(row)
