import os
from pathlib import Path


def load_prompt(name: str) -> str:
    override = os.getenv("PROMPTS_DIR")
    if override:
        path = Path(override) / name
    else:
        path = Path(__file__).resolve().parent.parent.parent / "prompts" / name
    return path.read_text(encoding="utf-8")
