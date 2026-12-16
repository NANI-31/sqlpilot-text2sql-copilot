"""Centralized path and runtime configuration for SQLPilot."""

import os
from pathlib import Path

from dotenv import load_dotenv
from pydantic import BaseModel

from app.core.constants import (
    APP_NAME,
    APP_TITLE,
    APP_VERSION,
    DEFAULT_MAX_RETRIES,
    EMBEDDING_MODEL_NAME,
    ENVIRONMENT,
    MAX_SQL_ROWS,
    SUPPORTED_DATABASES,
)

SERVER_ROOT = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = SERVER_ROOT

load_dotenv(SERVER_ROOT / ".env")

DATA_DIR = SERVER_ROOT / "data"
DATABASES_DIR = DATA_DIR / "databases"
DEFAULT_DB_DIR = DATABASES_DIR
SCHEMA_DOCS_DIR = DATA_DIR / "schema_docs"
EVAL_DIR = DATA_DIR / "eval"
BENCHMARK_PATH = EVAL_DIR / "sql_benchmark.json"

INDEX_DIR = SERVER_ROOT / "indexes"
INDEXES_DIR = INDEX_DIR
FAISS_INDEX_PATH = INDEX_DIR / "schema.faiss"
METADATA_PATH = INDEX_DIR / "schema_metadata.json"

EVALUATION_DIR = SERVER_ROOT / "evaluation"
REPORTS_DIR = EVALUATION_DIR / "reports"
REPORT_PATH = REPORTS_DIR / "text2sql_benchmark.json"
FIGURE_PATH = REPORTS_DIR / "figures" / "benchmark_summary.png"
NOTEBOOKS_DIR = EVALUATION_DIR / "notebooks"

AVAILABLE_DATABASES: dict[str, str] = dict(SUPPORTED_DATABASES)
DEFAULT_MAX_LIMIT = MAX_SQL_ROWS


class Settings(BaseModel):
    """Runtime settings resolved from environment variables and defaults."""

    app_name: str = os.getenv("SQLPILOT_APP_NAME", APP_NAME)
    app_title: str = APP_TITLE
    app_version: str = APP_VERSION
    environment: str = os.getenv("SQLPILOT_ENV", ENVIRONMENT)
    cors_origin: str = os.getenv("CORS_ORIGIN", "*")
    embedding_model_name: str = EMBEDDING_MODEL_NAME
    max_sql_rows: int = MAX_SQL_ROWS
    default_max_retries: int = DEFAULT_MAX_RETRIES

    @property
    def cors_origins_list(self) -> list[str]:
        """Split the comma-separated CORS origins string into a clean list."""
        origins = [origin.strip() for origin in self.cors_origin.split(",") if origin.strip()]
        return origins or ["*"]


settings = Settings()
