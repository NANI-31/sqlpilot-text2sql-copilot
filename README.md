# SQLPilot — Stateful Multi-Agent Text-to-SQL & Automated Business Analyst Copilot

SQLPilot is a self-contained, read-only multi-agent analytics copilot built with **LangGraph**, **FAISS Schema RAG** (`OpenAIEmbeddings` + `IndexFlatIP`), **LCEL `PydanticOutputParser` (`Pydantic v2`)** structured SQL planning, a strict SQLite `PRAGMA query_only = ON` sandbox (`LangChain @tool`), **Pandas/NumPy 1.5x IQR** outlier detection, a **FastAPI** backend, and a **React + Vite + Tailwind + Axios** BI Copilot Console.

---

## Architecture Overview

```rust
[User NL Query + database_id]
              |
              v
+---------------------------+   Prompt Injection / DDL-DML   +-----+
| Node 1: guardrail_gate    | -----------------------------> | END |
+---------------------------+                                +-----+
              | Safe
              v
+---------------------------+
| Node 2: schema_retriever  |  FAISS IndexFlatIP (OpenAIEmbeddings)
+---------------------------+  over data/schema_docs/*.yaml
              |
              v
+---------------------------+   SQL Error & retry_count < 3
| Node 3: sql_planner_      | <----------------------------+
|         executor          |                              |
+---------------------------+                              |
     |                  |                                  |
     | sql_ok == True   +----------------------------------+
     v                  | retry_count >= 3
+---------------------------+         +---------------------------+
| Node 4: analyst_          |         | abstention_handler        |
|         synthesizer       |         | (bounded termination)     |
+---------------------------+         +---------------------------+
     |                                             |
     +--------------------> END <------------------+
```

---

## Project Structure

```rust
06_sqlpilot_text2sql_copilot/
├── client/                                 # React + Vite + Tailwind v4 + Axios (.jsx/.js)
│   ├── README.md
│   ├── index.html                          # Inter + JetBrains Mono + bg-canvas
│   ├── package.json                        # Tailwind v4, @tailwindcss/vite, clsx, tailwind-merge
│   ├── vite.config.js                      # @tailwindcss/vite + '@' -> './src' alias
│   └── src/
│       ├── config/
│       │   ├── benchmarks.js               # Observed 20-query & adversarial benchmark summary
│       │   └── env.js                      # API_BASE_URL & timeout configuration
│       ├── lib/
│       │   ├── apiClient.js                # Axios client & FastAPI endpoint helpers
│       │   └── cn.js                       # clsx + tailwind-merge helper
│       ├── components/
│       │   ├── common/
│       │   │   ├── AnomalyBadge.jsx        # 1.5x IQR outlier badge & bounds breakdown
│       │   │   ├── ErrorBoundary.jsx       # Top-level React error boundary
│       │   │   └── WarmupBanner.jsx        # /health backend warmup & offline banner
│       │   ├── layout/
│       │   │   └── AppShell.jsx            # 240px midnight-navy sidebar + mobile drawer
│       │   ├── sql/
│       │   │   ├── AgentTimeline.jsx       # LangGraph execution trace timeline
│       │   │   ├── DatabaseSelector.jsx    # Target DB switcher & schema inspector
│       │   │   ├── ResultTable.jsx         # Paginated query table & CSV export
│       │   │   └── SqlViewer.jsx           # Read-only SQL display & FAISS schema chips
│       │   └── ui/
│       │       ├── Badge.jsx               # Blade status badge primitive
│       │       ├── Button.jsx              # Blade button primitive
│       │       └── Card.jsx                # Blade surface card primitive
│       ├── pages/
│       │   ├── CopilotPage.jsx             # BI Analyst Copilot view
│       │   └── SchemaBenchmarksPage.jsx    # Schema explorer & evaluation benchmarks view
│       ├── App.jsx
│       ├── index.css                       # Tailwind v4 @theme Blade design tokens
│       └── main.jsx
├── server/                                 # FastAPI, LangGraph, FAISS Schema RAG & DBs
│   ├── .env.example
│   ├── README.md
│   ├── requirements.txt
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                         # FastAPI entrypoint (uvicorn app.main:app)
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── deps.py                     # FastAPI Depends() providers
│   │   │   ├── routes_analyst.py           # /schemas/{db_id}, /presets, /ask-analyst
│   │   │   └── routes_health.py            # /health
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py                   # Settings + DATA_DIR, INDEX_DIR paths
│   │   │   └── constants.py                # APP_NAME, ENVIRONMENT, MAX_SQL_ROWS, SUPPORTED_DATABASES
│   │   ├── graph/
│   │   │   ├── __init__.py
│   │   │   ├── analyst_graph.py            # Cyclic LangGraph state machine & LCEL SQLPlan
│   │   │   └── guardrails.py               # Prompt-injection & DDL/DML SQL gate
│   │   ├── retrieval/
│   │   │   ├── __init__.py
│   │   │   └── schema_rag.py               # YAML schema generator + FAISS IndexFlatIP
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   └── analyst.py                  # Pydantic API & SQLPlan schemas
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── analyst_service.py          # Service facade for graph, schema, and presets
│   │   │   └── analytics.py                # 1.5x IQR outlier detection + executive brief
│   │   └── tools/
│   │       ├── __init__.py
│   │       └── sql_sandbox.py              # Read-only SQLite URI + PRAGMA query_only=ON
│   ├── data/
│   │   ├── __init__.py
│   │   ├── build_databases.py              # Chinook downloader + Olist demo warehouse builder
│   │   ├── databases/
│   │   │   ├── chinook.db                  # Chinook SQLite store (11 tables, ~0.96 MB)
│   │   │   └── olist_demo.db               # Compact Olist marketplace SQLite (9 tables, ~0.85 MB)
│   │   ├── eval/
│   │   │   └── sql_benchmark.json          # 20 curated join/CTE/window ground-truth queries
│   │   └── schema_docs/
│   │       ├── chinook.yaml                # Auto-introspected Chinook schema + categorical samples
│   │       └── olist_demo.yaml             # Auto-introspected Olist schema + categorical samples
│   └── indexes/
│       ├── schema.faiss                    # FAISS IndexFlatIP (20 table chunks)
│       └── schema_metadata.json
├── .gitignore
└── README.md

---

## Quickstart

### 1. Python Backend (`server/`)

```rust
cd server
pip install -r requirements.txt

# Optional: rebuild databases & FAISS schema index
python -m data.build_databases
python -m app.retrieval.schema_rag

# Launch FastAPI server on http://127.0.0.1:8000
uvicorn app.main:app --reload --port 8000
```

### 2. React BI Copilot Console (`client/`)

```rust
cd client
npm install
npm run dev
```

Open the Vite dev URL shown in the terminal (default `http://localhost:5173`). Configure `LLM_API_KEY` and `LLM_BASE_URL` in `server/.env` (copied from `server/.env.example`) to enable live LCEL `PydanticOutputParser` SQL planning via OpenRouter, OpenAI, or Groq.
