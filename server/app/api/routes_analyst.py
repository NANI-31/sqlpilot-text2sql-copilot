"""Text-to-SQL analyst, schema inspection, and preset query API routes."""

from typing import Any

from fastapi import APIRouter, Depends

from app.api.deps import validate_database_id
from app.schemas.analyst import AskAnalystRequest, AskAnalystResponse
from app.services.analyst_service import ask_analyst, get_presets, get_schema_info

router = APIRouter(tags=["analyst"])


@router.get("/schemas/{db_id}")
def get_schema_route(db_id: str = Depends(validate_database_id)) -> dict[str, Any]:
    """Return structured YAML schema documentation for the requested database."""
    return get_schema_info(db_id)


@router.get("/presets")
def get_presets_route() -> dict[str, Any]:
    """Return curated analytical preset questions and security injection test payload."""
    return get_presets()


@router.post("/ask-analyst", response_model=AskAnalystResponse)
def ask_analyst_route(payload: AskAnalystRequest) -> AskAnalystResponse:
    """Run the cyclic LangGraph Text-to-SQL & Business Analyst pipeline."""
    return ask_analyst(payload)
