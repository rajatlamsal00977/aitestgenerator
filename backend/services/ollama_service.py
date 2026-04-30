import json
import re
from typing import Any, Optional

import httpx

from ai.prompts import load_prompt
from config import settings
from models.schemas import GenerateResponse, TestCase, ValidateResponse


def _strip_code_fence(text: str) -> str:
    t = text.strip()
    m = re.match(r"^```(?:json)?\s*([\s\S]*?)```\s*$", t)
    if m:
        return m.group(1).strip()
    return t


def _parse_test_cases_payload(data: Any) -> list[dict]:
    if isinstance(data, dict) and "test_cases" in data:
        return list(data["test_cases"])
    if isinstance(data, list):
        return data
    raise ValueError("Response must be a JSON object with test_cases array")


async def generate_test_cases(
    input_text: str, rag_context: Optional[str] = None
) -> GenerateResponse:
    system = load_prompt("test_case_prompt.txt")
    user_parts = []
    if rag_context:
        user_parts.append(
            "Relevant prior test knowledge (use to avoid duplication and improve coverage):\n"
            f"{rag_context}\n"
        )
    user_parts.append(
        f"Requirement or user story:\n\n{input_text}\n\nReturn ONLY valid JSON matching the schema."
    )
    user = "\n\n".join(user_parts)
    payload = {
        "model": settings.ollama_model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "stream": False,
        "format": "json",
    }
    url = f"{settings.ollama_base_url.rstrip('/')}/api/chat"
    async with httpx.AsyncClient(timeout=120.0) as client:
        r = await client.post(url, json=payload)
        r.raise_for_status()
        body = r.json()
    content = body.get("message", {}).get("content", "")
    if not content:
        raise ValueError("Empty response from Ollama")
    raw = _strip_code_fence(content)
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        repaired = await _repair_json_with_ollama(raw, input_text)
        parsed = json.loads(repaired)
    cases_raw = _parse_test_cases_payload(parsed)
    test_cases: list[TestCase] = []
    for i, c in enumerate(cases_raw):
        tc = TestCase(
            id=str(c.get("id") or f"TC{i+1:03d}"),
            title=str(c.get("title", "Untitled")),
            steps=list(c.get("steps") or []),
            expected_result=str(c.get("expected_result", "")),
            priority=_coerce_priority(c.get("priority")),
            type=_coerce_type(c.get("type")),
        )
        test_cases.append(tc)
    return GenerateResponse(test_cases=test_cases)


def _coerce_priority(v: Any) -> str:
    s = str(v or "Medium").strip()
    if s in ("High", "Medium", "Low"):
        return s
    return "Medium"


def _coerce_type(v: Any) -> str:
    s = str(v or "Positive").strip()
    if s in ("Positive", "Negative", "Edge"):
        return s
    return "Positive"


async def _repair_json_with_ollama(bad: str, context: str) -> str:
    system = "You output ONLY valid minified JSON. No markdown, no commentary."
    user = (
        "Fix this into a single JSON object with key test_cases (array of objects with "
        "id, title, steps, expected_result, priority, type). Original context:\n"
        f"{context[:2000]}\n\nBroken output:\n{bad[:8000]}"
    )
    payload = {
        "model": settings.ollama_model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "stream": False,
        "format": "json",
    }
    url = f"{settings.ollama_base_url.rstrip('/')}/api/chat"
    async with httpx.AsyncClient(timeout=120.0) as client:
        r = await client.post(url, json=payload)
        r.raise_for_status()
        body = r.json()
    content = body.get("message", {}).get("content", "")
    return _strip_code_fence(content)


async def generate_script(test_case: dict) -> str:
    system = load_prompt("script_prompt.txt")
    user = json.dumps(test_case, ensure_ascii=False)
    payload = {
        "model": settings.ollama_model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "stream": False,
    }
    url = f"{settings.ollama_base_url.rstrip('/')}/api/chat"
    async with httpx.AsyncClient(timeout=120.0) as client:
        r = await client.post(url, json=payload)
        r.raise_for_status()
        body = r.json()
    return body.get("message", {}).get("content", "").strip()


async def validate_test_cases(test_cases: list[dict]) -> ValidateResponse:
    system = load_prompt("validation_prompt.txt")
    user = json.dumps({"test_cases": test_cases}, ensure_ascii=False)
    payload = {
        "model": settings.ollama_model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "stream": False,
        "format": "json",
    }
    url = f"{settings.ollama_base_url.rstrip('/')}/api/chat"
    async with httpx.AsyncClient(timeout=120.0) as client:
        r = await client.post(url, json=payload)
        r.raise_for_status()
        body = r.json()
    content = _strip_code_fence(body.get("message", {}).get("content", ""))
    data = json.loads(content)
    issues = list(data.get("issues") or [])
    suggestions = list(data.get("suggestions") or [])
    return ValidateResponse(issues=[str(x) for x in issues], suggestions=[str(x) for x in suggestions])
