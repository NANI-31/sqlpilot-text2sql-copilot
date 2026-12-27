"""Health and readiness API routes."""

from typing import Any

from fastapi import APIRouter

from app.services.analyst_service import get_health_status

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict[str, Any]:
    """Return service status, supported databases, and FAISS index readiness."""
    return get_health_status()
