"""FastAPI application entry point for SQLPilot."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes_analyst import router as analyst_router
from app.api.routes_health import router as health_router
from app.core.config import APP_TITLE, APP_VERSION, get_cors_origins

app = FastAPI(
    title=APP_TITLE,
    version=APP_VERSION,
    description=(
        "Read-only multi-agent analytical copilot powered by LangGraph, FAISS Schema RAG, "
        "LCEL PydanticOutputParser SQL planning, SQLite query_only sandbox, and IQR outlier detection."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(analyst_router)
