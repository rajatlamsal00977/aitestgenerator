from typing import Literal, Optional

from pydantic import BaseModel, Field


class TestCase(BaseModel):
    id: str
    title: str
    steps: list[str]
    expected_result: str
    priority: Literal["High", "Medium", "Low"]
    type: Literal["Positive", "Negative", "Edge"]


class GenerateRequest(BaseModel):
    input_text: str = Field(..., min_length=1)
    persist: bool = False


class GenerateResponse(BaseModel):
    test_cases: list[TestCase]
    batch_id: Optional[str] = None


class ScriptRequest(BaseModel):
    test_case: dict


class ScriptResponse(BaseModel):
    script: str


class ValidateRequest(BaseModel):
    test_cases: list[dict]


class ValidateResponse(BaseModel):
    issues: list[str]
    suggestions: list[str]


class HistoryItem(BaseModel):
    id: str
    input_text: str
    test_cases: list[TestCase]
    created_at: str


class HistoryResponse(BaseModel):
    items: list[HistoryItem]
