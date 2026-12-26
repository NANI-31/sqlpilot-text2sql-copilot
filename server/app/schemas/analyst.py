"""Pydantic schemas for FastAPI endpoints, SQL planning, and guardrails."""

from typing import Any, Literal

from pydantic import BaseModel, Field


class GuardrailResult(BaseModel):
    """Structured outcome of the guardrail gate."""

    allowed: bool = Field(..., description="Whether the request is safe to process.")
    risk_category: str = Field(
        default="safe",
        description="Category: safe, prompt_injection_override, destructive_sql_intent, raw_ddl_dml_command.",
    )
    reason: str = Field(..., description="Human-readable explanation of the decision.")
    matched_patterns: list[str] = Field(default_factory=list)


class SQLPlan(BaseModel):
    """Structured SQL generation plan parsed via LCEL PydanticOutputParser."""

    reasoning: str = Field(..., description="Brief analytical plan and join strategy.")
    target_tables: list[str] = Field(default_factory=list, description="Tables referenced.")
    sql: str = Field(..., description="Single read-only SQLite SELECT or WITH query.")


class AskAnalystRequest(BaseModel):
    """Input payload for /ask-analyst."""

    question: str = Field(..., min_length=1, max_length=2000)
    database_id: Literal["olist_demo", "chinook"] = Field(default="olist_demo")
    max_retries: int = Field(default=3, ge=1, le=5)


class AskAnalystResponse(BaseModel):
    """Structured response payload returned by /ask-analyst."""

    question: str
    database_id: str
    guardrail_allowed: bool
    guardrail_risk: str
    guardrail_reason: str
    abstained: bool
    retry_count: int
    planner_mode: str
    plan_reasoning: str
    planned_sql: str
    executed_sql: str
    sql_ok: bool
    sql_error: str
    columns: list[str]
    rows: list[dict[str, Any]]
    row_count: int
    truncated: bool
    execution_ms: float
    retrieved_schema: list[dict[str, Any]]
    iqr_report: dict[str, Any]
    executive_summary: str
    trace: list[str]
