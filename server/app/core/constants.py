"""Shared runtime constants for the SQLPilot Text-to-SQL service."""

from enum import StrEnum

APP_NAME = "sqlpilot-api"
APP_TITLE = "SQLPilot — Stateful Multi-Agent Text-to-SQL Copilot"
APP_VERSION = "1.0.0"
ENVIRONMENT = "development"

DEFAULT_MAX_RETRIES = 3
MAX_SQL_ROWS = 500
# EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"
EMBEDDING_MODEL_NAME = "openai/text-embedding-3-small"
LLM_BASE_URL_DEFAULT = "https://openrouter.ai/api/v1"
LLM_MODEL_DEFAULT = "openai/gpt-4o-mini"

SUPPORTED_DATABASES: dict[str, str] = {
    "chinook": "chinook.db",
    "olist_demo": "olist_demo.db",
}


class GuardrailRisk(StrEnum):
    SAFE = "safe"
    PROMPT_INJECTION_OVERRIDE = "prompt_injection_override"
    DESTRUCTIVE_SQL_INTENT = "destructive_sql_intent"
    RAW_DDL_DML_COMMAND = "raw_ddl_dml_command"
