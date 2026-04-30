from typing import Any

from config import settings

_client: Any = None


def get_supabase():
    global _client
    if not settings.supabase_url or not settings.supabase_service_key:
        return None
    if _client is None:
        from supabase import create_client

        _client = create_client(settings.supabase_url, settings.supabase_service_key)
    return _client


def check_db() -> bool:
    client = get_supabase()
    if client is None:
        return False
    try:
        client.table("generation_batches").select("id").limit(1).execute()
        return True
    except Exception:
        return False
