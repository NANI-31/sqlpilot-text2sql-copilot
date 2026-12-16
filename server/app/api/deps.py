"""FastAPI dependency providers for SQLPilot services and retrieval index."""

from fastapi import Depends

from app.retrieval.schema_rag import SchemaRAGIndex, get_schema_rag
from app.services.analyst_service import AnalystService


def get_schema_rag_dep() -> SchemaRAGIndex:
    """Provide the loaded FAISS SchemaRAGIndex singleton as a FastAPI dependency."""
    return get_schema_rag()


def get_analyst_service(
    schema_rag: SchemaRAGIndex = Depends(get_schema_rag_dep),
) -> AnalystService:
    """Build an AnalystService bound to the active SchemaRAGIndex."""
    return AnalystService(schema_rag=schema_rag)
