from typing import Optional

from fastapi import APIRouter, HTTPException

from config import settings
from models.schemas import GenerateRequest, GenerateResponse
from services.history_service import save_batch
from services.ollama_service import generate_test_cases
from services.rag_service import retrieve_context, store_chunks_for_batch

router = APIRouter(tags=["generate"])


@router.post("/generate-testcases", response_model=GenerateResponse)
async def generate_testcases(req: GenerateRequest) -> GenerateResponse:
    rag: Optional[str] = None
    if settings.rag_enabled:
        rag = await retrieve_context(req.input_text)
    result = await generate_test_cases(req.input_text, rag_context=rag)
    batch_id: Optional[str] = None
    if req.persist:
        payload = [t.model_dump() for t in result.test_cases]
        saved = save_batch(req.input_text, payload)
        if not saved:
            raise HTTPException(
                status_code=503,
                detail="Database not configured or failed to save. Check Supabase env vars.",
            )
        batch_id = saved
        await store_chunks_for_batch(batch_id, result.test_cases)
    return GenerateResponse(test_cases=result.test_cases, batch_id=batch_id)
