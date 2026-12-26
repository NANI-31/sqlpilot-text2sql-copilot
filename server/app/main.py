"""FastAPI application entry point for SQLPilot."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes_analyst import router as analyst_router
from app.api.routes_health import router as health_router
from app.core.config import settings

app = FastAPI(
    title=settings.app_title,
    version=settings.app_version,
    description=(
        "Read-only multi-agent analytical copilot powered by LangGraph, FAISS Schema RAG, "
        "LCEL PydanticOutputParser SQL planning, SQLite query_only sandbox, and IQR outlier detection."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(analyst_router)
