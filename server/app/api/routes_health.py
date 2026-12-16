"""Health and readiness API routes."""

from typing import Any

from fastapi import APIRouter, Depends

from app.api.deps import get_analyst_service
from app.services.analyst_service import AnalystService

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check(
    service: AnalystService = Depends(get_analyst_service),
) -> dict[str, Any]:
    """Return service status, supported databases, and FAISS index readiness."""
    return service.get_health_status()
