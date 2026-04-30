from fastapi import APIRouter

from models.schemas import ValidateRequest, ValidateResponse
from services.ollama_service import validate_test_cases as run_validation

router = APIRouter(tags=["validate"])


@router.post("/validate-testcases", response_model=ValidateResponse)
async def validate_endpoint(req: ValidateRequest) -> ValidateResponse:
    return await run_validation(req.test_cases)
