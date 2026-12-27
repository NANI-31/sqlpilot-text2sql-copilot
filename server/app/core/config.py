"""Centralized paths and environment configuration for SQLPilot."""

import os
from pathlib import Path

from dotenv import load_dotenv

from app.core.constants import (
    APP_NAME as _DEFAULT_APP_NAME,
    APP_TITLE,
    APP_VERSION,
    DEFAULT_MAX_RETRIES,
    EMBEDDING_MODEL_NAME as _DEFAULT_EMBEDDING_MODEL,
    ENVIRONMENT as _DEFAULT_ENVIRONMENT,
    LLM_BASE_URL_DEFAULT,
    LLM_MODEL_DEFAULT,
    MAX_SQL_ROWS,
    SUPPORTED_DATABASES,
)

SERVER_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(SERVER_ROOT / ".env")

DATABASES_DIR = SERVER_ROOT / "data" / "databases"
SCHEMA_DOCS_DIR = SERVER_ROOT / "data" / "schema_docs"
BENCHMARK_PATH = SERVER_ROOT / "data" / "eval" / "sql_benchmark.json"

INDEX_DIR = SERVER_ROOT / "indexes"
FAISS_INDEX_PATH = INDEX_DIR / "schema.faiss"
METADATA_PATH = INDEX_DIR / "schema_metadata.json"

APP_NAME = os.getenv("SQLPILOT_APP_NAME", _DEFAULT_APP_NAME)
ENVIRONMENT = os.getenv("SQLPILOT_ENV", _DEFAULT_ENVIRONMENT)
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "*")

EMBEDDING_MODEL_NAME = os.getenv("EMBEDDING_MODEL", _DEFAULT_EMBEDDING_MODEL).strip() or _DEFAULT_EMBEDDING_MODEL
LLM_API_KEY = os.getenv("LLM_API_KEY", "").strip()
LLM_BASE_URL = os.getenv("LLM_BASE_URL", LLM_BASE_URL_DEFAULT).strip() or LLM_BASE_URL_DEFAULT
LLM_MODEL = os.getenv("LLM_MODEL", LLM_MODEL_DEFAULT).strip() or LLM_MODEL_DEFAULT


def get_cors_origins() -> list[str]:
    """Split the comma-separated CORS origins string into a clean list."""
    origins = [origin.strip() for origin in CORS_ORIGIN.split(",") if origin.strip()]
    return origins or ["*"]


def get_llm_config() -> dict[str, str] | None:
    """Return OpenRouter / OpenAI-compatible LLM config if LLM_API_KEY is set."""
    api_key = os.getenv("LLM_API_KEY", LLM_API_KEY).strip()
    if not api_key:
        return None
    base_url = os.getenv("LLM_BASE_URL", LLM_BASE_URL).strip() or LLM_BASE_URL_DEFAULT
    model = os.getenv("LLM_MODEL", LLM_MODEL).strip() or LLM_MODEL_DEFAULT
    return {
        "api_key": api_key,
        "base_url": base_url,
        "model": model,
    }
