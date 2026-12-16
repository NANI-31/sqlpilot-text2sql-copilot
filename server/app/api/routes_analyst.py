"""Text-to-SQL analyst, schema inspection, and preset query API routes."""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_analyst_service
from app.schemas.analyst import AskAnalystRequest, AskAnalystResponse
from app.services.analyst_service import AnalystService, UnknownDatabaseError

router = APIRouter(tags=["analyst"])


@router.get("/schemas/{db_id}")
def get_schema(
    db_id: str,
    service: AnalystService = Depends(get_analyst_service),
) -> dict[str, Any]:
    """Return structured YAML schema documentation for the requested database."""
    try:
        return service.get_database_schema(db_id)
    except UnknownDatabaseError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc


@router.get("/presets")
def get_presets(
    service: AnalystService = Depends(get_analyst_service),
) -> dict[str, Any]:
    """Return curated analytical preset questions and security injection test payload."""
    return service.get_presets()


@router.post("/ask-analyst", response_model=AskAnalystResponse)
def ask_analyst(
    payload: AskAnalystRequest,
    service: AnalystService = Depends(get_analyst_service),
) -> AskAnalystResponse:
    """Run the cyclic LangGraph Text-to-SQL & Business Analyst pipeline."""
    return service.ask_analyst(payload)
