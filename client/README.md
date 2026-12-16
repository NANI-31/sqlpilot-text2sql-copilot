# SQLPilot Client — Razorpay Blade UI Architecture

React + Vite + Tailwind CSS v4 frontend for the **SQLPilot** Multi-Agent Text-to-SQL & Business Analyst Copilot.

---

## Layout & Component Architecture

```rust
main.jsx (ErrorBoundary + index.css @theme tokens)
   │
   ▼
App.jsx (Health, Schema & Active View State)
   │
   ▼
components/layout/AppShell.jsx (Fixed 240px Midnight-Navy Sidebar + Mobile Drawer + WarmupBanner)
   ├──► View 1: pages/CopilotPage.jsx (BI Analyst Copilot)
   │      ├──► components/sql/DatabaseSelector.jsx (olist_demo / chinook + inline schema)
   │      ├──► Query Composer Card (presets + SQL injection test + Run SQLPilot)
   │      ├──► components/sql/AgentTimeline.jsx (LangGraph node execution trace)
   │      ├──► components/common/AnomalyBadge.jsx (1.5x IQR outlier monitor)
   │      ├──► components/sql/SqlViewer.jsx (Generated SQL + FAISS context badges)
   │      └──► components/sql/ResultTable.jsx (14px data table + CSV export)
   │
   └──► View 2: pages/SchemaBenchmarksPage.jsx (Schema & Benchmarks)
          ├──► Observed Benchmark Cards & Tables (EX, Recall@5, Latency, Security)
          └──► Live Warehouse Schema Explorer (/schemas/{db_id})
```

---

## File Guide

| File | Purpose |
| :--- | :--- |
| `index.html` | Loads `Inter` + `JetBrains Mono` fonts and sets `<body class="bg-canvas text-ink antialiased">`. |
| `vite.config.js` | Configures `@vitejs/plugin-react`, `@tailwindcss/vite`, `@` path alias, and `/api` dev proxy. |
| `src/index.css` | Tailwind v4 `@theme` design tokens (`#f4f6fb` canvas, `#ffffff` surface, `#071a33` navy, `#2563eb` accent, `#0f172a` ink) and `.custom-scrollbar` / `.stable-scrollbar`. |
| `src/lib/cn.js` | `clsx` + `tailwind-merge` class utility. |
| `src/lib/apiClient.js` | Axios client for `/health`, `/presets`, `/schemas/{db_id}`, and `/ask-analyst`. |
| `src/components/ui/` | Reusable Razorpay Blade UI primitives (`Button.jsx`, `Card.jsx`, `Badge.jsx`). |
| `src/components/common/` | `ErrorBoundary.jsx`, `WarmupBanner.jsx`, and `AnomalyBadge.jsx`. |
| `src/components/layout/AppShell.jsx` | Fixed `240px` left sidebar, mobile drawer, and `.stable-scrollbar` viewport shell. |
| `src/components/sql/` | Domain components (`DatabaseSelector.jsx`, `AgentTimeline.jsx`, `SqlViewer.jsx`, `ResultTable.jsx`). |
| `src/pages/` | `CopilotPage.jsx` and `SchemaBenchmarksPage.jsx`. |

---

## Local Development & Build

```rust
npm install
npm run dev
npm run build
```
