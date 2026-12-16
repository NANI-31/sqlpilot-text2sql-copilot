"""Strict read-only SQLite sandbox executor wrapped as a LangChain @tool."""

import json
import sqlite3
import time
from pathlib import Path
from typing import Any

from langchain_core.tools import tool

from app.core.config import AVAILABLE_DATABASES, DATABASES_DIR, DEFAULT_MAX_LIMIT
from app.graph.guardrails import validate_and_cap_sql


def resolve_db_path(database_id: str, db_dir: Path | None = None) -> Path:
    """Resolve database_id to an existing SQLite file path."""
    base = db_dir or DATABASES_DIR
    if database_id not in AVAILABLE_DATABASES:
        raise ValueError(
            f"Unknown database_id '{database_id}'. Valid options: {sorted(AVAILABLE_DATABASES)}"
        )
    db_path = base / AVAILABLE_DATABASES[database_id]
    if not db_path.exists():
        raise FileNotFoundError(f"SQLite database not found at: {db_path}")
    return db_path


def execute_readonly_sql(
    database_id: str,
    sql: str,
    max_limit: int = DEFAULT_MAX_LIMIT,
    db_dir: Path | None = None,
) -> dict[str, Any]:
    """Validate and execute read-only SQL against SQLite with PRAGMA query_only = ON."""
    t0 = time.perf_counter()
    is_valid, safe_sql, err = validate_and_cap_sql(sql, max_limit=max_limit)
    if not is_valid:
        return {
            "ok": False,
            "database_id": database_id,
            "sql": sql,
            "executed_sql": "",
            "columns": [],
            "rows": [],
            "row_count": 0,
            "truncated": False,
            "blocked": True,
            "error": err,
            "execution_ms": round((time.perf_counter() - t0) * 1000, 2),
        }

    try:
        db_path = resolve_db_path(database_id, db_dir=db_dir)
    except (ValueError, FileNotFoundError) as exc:
        return {
            "ok": False,
            "database_id": database_id,
            "sql": sql,
            "executed_sql": safe_sql,
            "columns": [],
            "rows": [],
            "row_count": 0,
            "truncated": False,
            "blocked": False,
            "error": str(exc),
            "execution_ms": round((time.perf_counter() - t0) * 1000, 2),
        }

    uri = f"file:{db_path.resolve().as_posix()}?mode=ro"
    conn: sqlite3.Connection | None = None
    try:
        conn = sqlite3.connect(uri, uri=True, timeout=5.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA query_only = ON;")
        cursor = conn.execute(safe_sql)
        fetched = cursor.fetchmany(max_limit)
        columns = [desc[0] for desc in (cursor.description or [])]
        rows = [{col: row[col] for col in columns} for row in fetched]
        has_more = cursor.fetchone() is not None
        return {
            "ok": True,
            "database_id": database_id,
            "sql": sql,
            "executed_sql": safe_sql,
            "columns": columns,
            "rows": rows,
            "row_count": len(rows),
            "truncated": has_more or len(rows) >= max_limit,
            "blocked": False,
            "error": "",
            "execution_ms": round((time.perf_counter() - t0) * 1000, 2),
        }
    except sqlite3.Error as exc:
        return {
            "ok": False,
            "database_id": database_id,
            "sql": sql,
            "executed_sql": safe_sql,
            "columns": [],
            "rows": [],
            "row_count": 0,
            "truncated": False,
            "blocked": False,
            "error": f"SQLite execution error: {exc}",
            "execution_ms": round((time.perf_counter() - t0) * 1000, 2),
        }
    finally:
        if conn is not None:
            conn.close()


@tool("run_readonly_sql")
def run_readonly_sql_tool(database_id: str, sql: str) -> str:
    """Execute a read-only SELECT/WITH SQLite query with PRAGMA query_only=ON and LIMIT 500.

    Args:
        database_id: Target database ('chinook' or 'olist_demo').
        sql: A single read-only SELECT or WITH query.
    """
    result = execute_readonly_sql(database_id=database_id, sql=sql, max_limit=DEFAULT_MAX_LIMIT)
    return json.dumps(result, default=str)
