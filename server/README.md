# SQLPilot Server — Architecture & Code Reading Guide

This guide explains the **SQLPilot** FastAPI, LangGraph, FAISS Schema RAG, and read-only SQLite sandbox architecture inside `server/`.

---

## Request & Multi-Agent Flow

```rust
Client Request
   │
   ▼
app/main.py (CORS + Settings + /health, /schemas/{db_id}, /presets, /ask-analyst)
   │
   ├──► api/deps.py ──► get_schema_rag_dep() ──► get_analyst_service()
   │
   ├──► api/routes_health.py ──► AnalystService.get_health_status()
   │
   └──► api/routes_analyst.py ──► AnalystService
          ├──► get_database_schema() ──► retrieval/schema_rag.py (YAML + FAISS)
          ├──► get_presets()         ──► curated analytical & injection test presets
          └──► ask_analyst()         ──► graph/analyst_graph.py (LangGraph)
                 ├──► Node 1: guardrail_gate (graph/guardrails.py)
                 ├──► Node 2: schema_retriever (FAISS IndexFlatIP)
                 ├──► Node 3: sql_planner_executor (Instructor / deterministic + tools/sql_sandbox.py)
                 └──► Node 4: analyst_synthesizer (services/analytics.py 1.5x IQR)
                              or abstention_handler (retry_count >= max_retries)
```

---

## Module Guide

| Order | File | Responsibility |
| :---: | :--- | :--- |
| 1 | `app/core/constants.py` | Shared runtime constants (`APP_NAME`, `ENVIRONMENT`, `DEFAULT_MAX_RETRIES`, `MAX_SQL_ROWS`, `SUPPORTED_DATABASES`, `GuardrailRisk`). |
| 2 | `app/core/config.py` | `Settings` instance (`settings`) and centralized paths (`DATA_DIR`, `DATABASES_DIR`, `INDEX_DIR`, `REPORTS_DIR`). |
| 3 | `app/schemas/analyst.py` | Pydantic v2 models (`GuardrailResult`, `SQLPlan`, `AskAnalystRequest`, `AskAnalystResponse`). |
| 4 | `app/retrieval/schema_rag.py` | SQLite schema introspection, YAML generator (`data/schema_docs/`), and `SchemaRAGIndex` (`all-MiniLM-L6-v2` + `IndexFlatIP`). |
| 5 | `app/graph/guardrails.py` | Prompt-injection screening and strict `SELECT`/`WITH` SQL allowlist validation (`LIMIT 500` enforcement). |
| 6 | `app/tools/sql_sandbox.py` | Read-only SQLite URI (`?mode=ro`) + `PRAGMA query_only = ON` LangChain `@tool`. |
| 7 | `app/services/analytics.py` | Pandas/NumPy `1.5 * IQR` statistical outlier detection and grounded executive summary synthesis. |
| 8 | `app/graph/analyst_graph.py` | Cyclic LangGraph state machine with bounded self-correction (`retry_count < max_retries`). |
| 9 | `app/services/analyst_service.py` | `AnalystService` facade wrapping LangGraph execution, schema inspection, health status, and presets. |
| 10 | `app/api/deps.py` | FastAPI `Depends(...)` providers (`get_schema_rag_dep`, `get_analyst_service`). |
| 11 | `app/api/routes_health.py` | Thin HTTP router for `GET /health`. |
| 12 | `app/api/routes_analyst.py` | Thin HTTP router for `GET /schemas/{db_id}`, `GET /presets`, and `POST /ask-analyst`. |
| 13 | `app/main.py` | FastAPI entrypoint configuring CORS and mounting routers. |

---

## API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service status, active environment, supported databases, and indexed table count. |
| `GET` | `/schemas/{db_id}` | Full introspected schema metadata for `olist_demo` or `chinook`. |
| `GET` | `/presets` | Curated analytical preset queries per database plus adversarial guardrail test payload. |
| `POST` | `/ask-analyst` | Runs the cyclic LangGraph pipeline and returns SQL, rows, trace, IQR report, and executive brief. |

---

## Verification & Local Run Commands

```rust
# Run end-to-end verification suite (guardrails, retry/abstention, FAISS RAG, IQR, FastAPI TestClient)
python -m evaluation.verify_system

# Run 20-query execution accuracy & 10-payload security benchmark
python -m evaluation.evaluate_sql

# Start FastAPI server on http://127.0.0.1:8000
uvicorn app.main:app --reload --port 8000
```
