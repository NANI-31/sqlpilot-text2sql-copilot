"""Pandas/NumPy IQR anomaly detection and executive summary synthesis."""

import re
from typing import Any

import numpy as np
import pandas as pd

_IDENTIFIER_COL_RE = re.compile(
    r"(^id$|_id$|^zip|zip_code|postal|year$|month$|quarter$|rank$|row_num|seq|sequential)",
    re.IGNORECASE,
)


def detect_iqr_anomalies(
    rows: list[dict[str, Any]],
    columns: list[str] | None = None,
) -> dict[str, Any]:
    """Detect statistical outliers in returned numeric columns via the 1.5 * IQR rule."""
    if not rows:
        return {
            "has_anomalies": False,
            "anomaly_count": 0,
            "evaluated_columns": [],
            "anomalies": [],
            "column_stats": {},
            "summary_note": "No rows returned for anomaly inspection.",
        }

    df = pd.DataFrame(rows)
    if columns:
        ordered_cols = [c for c in columns if c in df.columns]
        if ordered_cols:
            df = df[ordered_cols]

    label_cols = [c for c in df.columns if not pd.api.types.is_numeric_dtype(df[c])]
    evaluated_columns: list[str] = []
    anomalies: list[dict[str, Any]] = []
    column_stats: dict[str, dict[str, float]] = {}

    for col in df.columns:
        if _IDENTIFIER_COL_RE.search(str(col)):
            continue
        series = pd.to_numeric(df[col], errors="coerce").dropna()
        if len(series) < 4:
            continue
        if series.nunique() < 3:
            continue

        evaluated_columns.append(str(col))
        values = series.to_numpy(dtype=float)
        q1 = float(np.percentile(values, 25))
        q3 = float(np.percentile(values, 75))
        median = float(np.percentile(values, 50))
        iqr = float(q3 - q1)
        lower_bound = float(q1 - 1.5 * iqr)
        upper_bound = float(q3 + 1.5 * iqr)

        column_stats[str(col)] = {
            "count": int(len(values)),
            "min": round(float(np.min(values)), 4),
            "q1": round(q1, 4),
            "median": round(median, 4),
            "q3": round(q3, 4),
            "max": round(float(np.max(values)), 4),
            "iqr": round(iqr, 4),
            "lower_bound": round(lower_bound, 4),
            "upper_bound": round(upper_bound, 4),
        }

        if iqr <= 0.0:
            continue

        numeric_col = pd.to_numeric(df[col], errors="coerce")
        outlier_mask = (numeric_col < lower_bound) | (numeric_col > upper_bound)
        for idx, is_outlier in outlier_mask.items():
            if not bool(is_outlier):
                continue
            val = float(numeric_col.loc[idx])
            direction = "high" if val > upper_bound else "low"
            row_label = (
                str(df.loc[idx, label_cols[0]])
                if label_cols
                else f"row_{int(idx) + 1}"
            )
            anomalies.append(
                {
                    "row_index": int(idx),
                    "row_label": row_label,
                    "column": str(col),
                    "value": round(val, 4),
                    "direction": direction,
                    "lower_bound": round(lower_bound, 4),
                    "upper_bound": round(upper_bound, 4),
                    "iqr": round(iqr, 4),
                }
            )

    summary_note = (
        f"Detected {len(anomalies)} IQR outlier(s) across {len(evaluated_columns)} numeric column(s)."
        if anomalies
        else (
            f"No 1.5x IQR outliers detected across {len(evaluated_columns)} numeric column(s)."
            if evaluated_columns
            else "Insufficient numeric distribution (>=4 rows required) for IQR outlier analysis."
        )
    )

    return {
        "has_anomalies": len(anomalies) > 0,
        "anomaly_count": len(anomalies),
        "evaluated_columns": evaluated_columns,
        "anomalies": anomalies,
        "column_stats": column_stats,
        "summary_note": summary_note,
    }


_MONETARY_COL_RE = re.compile(
    r"(revenue|gmv|freight|price|payment_value|total_payment|total_spend|lifetime_spend|spend|^total$)",
    re.IGNORECASE,
)


def _format_value(val: Any, col_name: str = "") -> str:
    if isinstance(val, float):
        formatted = f"{val:,.2f}"
        return f"₹{formatted}" if _MONETARY_COL_RE.search(col_name) else formatted
    if isinstance(val, int):
        formatted = f"{val:,}"
        return f"₹{formatted}" if _MONETARY_COL_RE.search(col_name) else formatted
    return str(val)


def synthesize_executive_summary(
    question: str,
    database_id: str,
    sql: str,
    rows: list[dict[str, Any]],
    columns: list[str],
    iqr_report: dict[str, Any],
) -> str:
    """Create a grounded executive summary from SQL result rows and IQR anomaly stats."""
    if not rows:
        return (
            f"Executed read-only query against `{database_id}` for: \"{question}\". "
            "The query succeeded but returned 0 rows."
        )

    n_rows = len(rows)
    first_row = rows[0]
    highlights = ", ".join(
        f"{col}={_format_value(first_row[col], col)}" for col in columns[:4] if col in first_row
    )

    parts = [
        f"Analyzed {n_rows} result row(s) from `{database_id}`.",
        f"Lead record: {highlights}.",
    ]

    col_stats = iqr_report.get("column_stats", {})
    if col_stats:
        first_metric = next(iter(col_stats))
        st = col_stats[first_metric]
        prefix = "₹" if _MONETARY_COL_RE.search(first_metric) else ""
        parts.append(
            f"`{first_metric}` spans {prefix}{st['min']:,.2f} to {prefix}{st['max']:,.2f} "
            f"(median {prefix}{st['median']:,.2f}, IQR {prefix}{st['iqr']:,.2f})."
        )

    if iqr_report.get("has_anomalies"):
        top_anom = iqr_report["anomalies"][0]
        aprefix = "₹" if _MONETARY_COL_RE.search(top_anom["column"]) else ""
        parts.append(
            f"IQR Anomaly Alert: {iqr_report['anomaly_count']} statistical outlier(s) flagged; "
            f"most notable is `{top_anom['row_label']}` with `{top_anom['column']}` = "
            f"{aprefix}{top_anom['value']:,.2f} ({top_anom['direction']} vs bounds "
            f"[{aprefix}{top_anom['lower_bound']:,.2f}, {aprefix}{top_anom['upper_bound']:,.2f}])."
        )
    else:
        parts.append(iqr_report.get("summary_note", ""))

    return " ".join(p for p in parts if p)
