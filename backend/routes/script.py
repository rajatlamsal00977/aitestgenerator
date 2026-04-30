from fastapi import APIRouter

from models.schemas import ScriptRequest, ScriptResponse
from services.ollama_service import generate_script as build_automation_script

router = APIRouter(tags=["script"])


@router.post("/generate-script", response_model=ScriptResponse)
async def generate_script_endpoint(req: ScriptRequest) -> ScriptResponse:
    script = await build_automation_script(req.test_case)
    return ScriptResponse(script=script)
