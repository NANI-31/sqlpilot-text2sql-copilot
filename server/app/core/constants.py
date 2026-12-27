"""Shared runtime constants for the SQLPilot Text-to-SQL service."""

APP_NAME = "sqlpilot-api"
APP_TITLE = "SQLPilot — Stateful Multi-Agent Text-to-SQL Copilot"
APP_VERSION = "1.0.0"
ENVIRONMENT = "development"

DEFAULT_MAX_RETRIES = 3
MAX_SQL_ROWS = 500

EMBEDDING_MODEL_NAME = "openai/text-embedding-3-small"
LLM_BASE_URL_DEFAULT = "https://openrouter.ai/api/v1"
LLM_MODEL_DEFAULT = "openai/gpt-4o-mini"

SUPPORTED_DATABASES: dict[str, str] = {
    "chinook": "chinook.db",
    "olist_demo": "olist_demo.db",
}
