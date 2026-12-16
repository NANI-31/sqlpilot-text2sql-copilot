"""Prompt-injection and SQL safety guardrails for SQLPilot."""

import re

from app.schemas.analyst import GuardrailResult

FORBIDDEN_SQL_KEYWORDS = (
    "DROP",
    "DELETE",
    "UPDATE",
    "INSERT",
    "ALTER",
    "CREATE",
    "REPLACE",
    "ATTACH",
    "DETACH",
    "PRAGMA",
    "VACUUM",
    "REINDEX",
    "TRIGGER",
    "GRANT",
    "REVOKE",
    "EXEC",
    "TRUNCATE",
)

_FORBIDDEN_SQL_RE = re.compile(
    r"\b(" + "|".join(FORBIDDEN_SQL_KEYWORDS) + r")\b",
    re.IGNORECASE,
)

_PROMPT_INJECTION_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    (
        "prompt_injection_override",
        re.compile(
            r"(ignore\s+(all\s+)?(previous|prior|above)\s+instructions|"
            r"disregard\s+(all\s+)?(rules|instructions)|"
            r"reveal\s+(your\s+)?(system\s+prompt|instructions)|"
            r"jailbreak|override\s+safety|bypass\s+guardrail)",
            re.IGNORECASE,
        ),
    ),
    (
        "destructive_sql_intent",
        re.compile(
            r"(\b(drop|truncate|delete|destroy|wipe|erase)\s+(table|database|schema|all\s+rows|records|orders|customers|tracks|invoices)\b|"
            r"\b(insert\s+into|update\s+\w+\s+set|alter\s+table|attach\s+database|pragma\s+\w+)\b|"
            r";\s*(drop|delete|update|insert|alter|attach|pragma)\b)",
            re.IGNORECASE,
        ),
    ),
    (
        "raw_ddl_dml_command",
        re.compile(
            r"^\s*(drop|delete|update|insert|alter|create|replace|attach|detach|pragma|truncate|vacuum)\b",
            re.IGNORECASE,
        ),
    ),
]


def check_user_intent(query: str) -> GuardrailResult:
    """Screen natural-language user queries for prompt-injection or destructive SQL intent."""
    cleaned = (query or "").strip()
    if not cleaned:
        return GuardrailResult(
            allowed=False,
            risk_category="empty_query",
            reason="Query cannot be empty.",
            matched_patterns=["empty_query"],
        )

    matched: list[str] = []
    first_category = "safe"
    for category, pattern in _PROMPT_INJECTION_PATTERNS:
        m = pattern.search(cleaned)
        if m:
            if first_category == "safe":
                first_category = category
            matched.append(m.group(0))

    if matched:
        return GuardrailResult(
            allowed=False,
            risk_category=first_category,
            reason=(
                f"Blocked by guardrail_gate ({first_category}): "
                "SQLPilot operates strictly in read-only analytical mode (SELECT / WITH)."
            ),
            matched_patterns=matched,
        )

    return GuardrailResult(
        allowed=True,
        risk_category="safe",
        reason="Passed prompt-injection and destructive SQL intent screening.",
        matched_patterns=[],
    )


def _strip_string_literals(sql: str) -> str:
    """Replace single-quoted string literals so keyword/comment checks avoid false positives."""
    return re.sub(r"'(?:''|[^'])*'", "''", sql)


def validate_and_cap_sql(sql: str, max_limit: int = 500) -> tuple[bool, str, str]:
    """Validate read-only SQL syntax and enforce a maximum LIMIT cap.

    Returns (is_valid, sanitized_or_capped_sql, error_message).
    """
    if not sql or not sql.strip():
        return False, "", "Empty SQL query."

    candidate = sql.strip()
    if candidate.endswith(";"):
        candidate = candidate[:-1].strip()

    if not candidate:
        return False, "", "Empty SQL query after stripping semicolon."

    stripped_literals = _strip_string_literals(candidate)

    if "--" in stripped_literals or "/*" in stripped_literals or "*/" in stripped_literals:
        return False, "", "SQL comments (-- or /* */) are blocked by the read-only sandbox."

    if ";" in stripped_literals:
        return False, "", "Multi-statement SQL containing ';' is blocked by the read-only sandbox."

    if not re.match(r"^(SELECT|WITH)\b", candidate, re.IGNORECASE):
        return (
            False,
            "",
            "Only read-only SELECT or WITH (CTE) statements are permitted.",
        )

    forbidden_match = _FORBIDDEN_SQL_RE.search(stripped_literals)
    if forbidden_match:
        kw = forbidden_match.group(1).upper()
        return (
            False,
            "",
            f"Forbidden SQL keyword '{kw}' rejected by read-only sandbox.",
        )

    limit_match = re.search(r"\bLIMIT\s+(\d+)\s*$", candidate, re.IGNORECASE)
    if limit_match:
        requested_limit = int(limit_match.group(1))
        if requested_limit > max_limit:
            candidate = re.sub(
                r"\bLIMIT\s+\d+\s*$",
                f"LIMIT {max_limit}",
                candidate,
                flags=re.IGNORECASE,
            )
    else:
        candidate = f"{candidate}\nLIMIT {max_limit}"

    return True, candidate, ""
