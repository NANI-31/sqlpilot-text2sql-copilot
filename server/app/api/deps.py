"""FastAPI dependency helpers for SQLPilot."""

from fastapi import HTTPException, status

from app.core.config import SUPPORTED_DATABASES


def validate_database_id(db_id: str) -> str:
    """Validate that the requested database ID is supported, or raise HTTP 404."""
    if db_id not in SUPPORTED_DATABASES:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Unknown database '{db_id}'. Valid options: {sorted(SUPPORTED_DATABASES.keys())}",
        )
    return db_id
