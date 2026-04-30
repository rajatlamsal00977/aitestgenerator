import asyncio

from fastapi import APIRouter

from services.db import check_db

router = APIRouter(tags=["health"])


@router.get("/health")
async def health():
    db_ok = await asyncio.to_thread(check_db)
    return {
        "status": "ok",
        "database": "connected" if db_ok else "not_configured_or_unreachable",
    }
