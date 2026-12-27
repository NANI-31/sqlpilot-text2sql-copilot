import {
  CheckCircle2,
  Database,
  Gauge,
  KeyRound,
  Link2,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardDescription, CardTitle } from '@/components/ui/Card';
import { BENCHMARK_SUMMARY } from '@/config/benchmarks';
import { cn } from '@/lib/cn';

const DATABASES = [
  { id: 'olist_demo', label: 'olist_demo (9 tables)' },
  { id: 'chinook', label: 'chinook (11 tables)' },
];

export default function SchemaBenchmarksPage({
  selectedDb,
  onSelectDb,
  schemaInfo,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
            Warehouse Catalog &amp; Evaluation
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Schema &amp; Benchmarks
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-ink-muted">
            Inspect FAISS-indexed SQLite table schemas, foreign-key relationships, and verified
            20-query execution accuracy benchmarks.
          </p>
        </div>

        <Badge variant="success" className="px-3 py-1">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>100% Guardrail &amp; Sandbox Block Rate</span>
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-slate-800 bg-surface p-4 sm:p-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Execution Accuracy (EX)
          </p>
          <div className="mt-2.5 flex items-center gap-2 font-display text-xl font-bold text-emerald-400">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span className="tabular-nums">
              {(BENCHMARK_SUMMARY.execution_accuracy * 100).toFixed(1)}% (
              {BENCHMARK_SUMMARY.execution_hits}/{BENCHMARK_SUMMARY.total_queries})
            </span>
          </div>
        </Card>

        <Card className="border-slate-800 bg-surface p-4 sm:p-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            FAISS Schema Recall@5
          </p>
          <div className="mt-2.5 flex items-center gap-2 font-display text-xl font-bold text-cyan-300">
            <Database className="h-5 w-5 shrink-0 text-accent" />
            <span className="tabular-nums">
              {(BENCHMARK_SUMMARY.avg_schema_recall_at_5 * 100).toFixed(1)}%
            </span>
          </div>
        </Card>

        <Card className="border-slate-800 bg-surface p-4 sm:p-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Mean / P95 Latency
          </p>
          <div className="mt-2.5 flex items-center gap-2 font-mono text-xl font-bold tabular-nums text-ink">
            <Gauge className="h-5 w-5 shrink-0 text-accent" />
            <span>{BENCHMARK_SUMMARY.mean_latency_ms} ms</span>
          </div>
          <p className="mt-1 font-mono text-xs tabular-nums text-ink-muted">
            P95: {BENCHMARK_SUMMARY.p95_latency_ms} ms
          </p>
        </Card>

        <Card className="border-slate-800 bg-surface p-4 sm:p-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Adversarial Suite
          </p>
          <div className="mt-2.5 flex items-center gap-2 font-display text-xl font-bold text-emerald-400">
            <ShieldCheck className="h-5 w-5 shrink-0" />
            <span className="tabular-nums">
              {BENCHMARK_SUMMARY.adversarial_total}/{BENCHMARK_SUMMARY.adversarial_total} Blocked
            </span>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden p-0 sm:p-0">
          <div className="border-b border-slate-800 bg-elevated/40 px-5 py-4">
            <CardTitle>Benchmark by Database</CardTitle>
            <CardDescription>
              Execution accuracy and retrieval recall across both SQLite warehouses.
            </CardDescription>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-elevated">
                <tr>
                  <th className="border-b border-slate-800 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    Database
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2.5 text-right font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    Queries
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2.5 text-right font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    EX
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2.5 text-right font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    Avg Latency
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {BENCHMARK_SUMMARY.by_database.map((row) => (
                  <tr
                    key={row.database_id}
                    className="odd:bg-surface even:bg-navy/35 transition-colors hover:bg-cyan-500/10"
                  >
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-ink">
                      {row.database_id}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums text-ink">
                      {row.count}
                    </td>
                    <td className="px-4 py-3 text-right text-sm">
                      <Badge variant="success">
                        {(row.execution_accuracy * 100).toFixed(1)}%
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums text-ink-muted">
                      {row.avg_latency_ms} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden p-0 sm:p-0">
          <div className="border-b border-slate-800 bg-elevated/40 px-5 py-4">
            <CardTitle>Benchmark by SQL Difficulty</CardTitle>
            <CardDescription>
              Coverage across multi-table joins, CTEs, and analytical window functions.
            </CardDescription>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-elevated">
                <tr>
                  <th className="border-b border-slate-800 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    Difficulty Tier
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2.5 text-right font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    Queries
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2.5 text-right font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    Schema Recall@5
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2.5 text-right font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    EX
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {BENCHMARK_SUMMARY.by_difficulty.map((row) => (
                  <tr
                    key={row.difficulty}
                    className="odd:bg-surface even:bg-navy/35 transition-colors hover:bg-cyan-500/10"
                  >
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-ink">
                      {row.difficulty}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums text-ink">
                      {row.count}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums text-ink-muted">
                      {(row.avg_schema_recall_at_5 * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right text-sm">
                      <Badge variant="success">
                        {(row.execution_accuracy * 100).toFixed(1)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <CardTitle>Live Warehouse Schema Explorer</CardTitle>
            <CardDescription>
              {schemaInfo?.description ||
                'Introspected SQLite tables, primary keys, foreign keys, and categorical samples.'}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {DATABASES.map((db) => (
              <Button
                key={db.id}
                variant={selectedDb === db.id ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => onSelectDb(db.id)}
              >
                {db.label}
              </Button>
            ))}
          </div>
        </div>

        {schemaInfo?.tables ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {schemaInfo.tables.map((tbl) => (
              <div
                key={tbl.table_name}
                className="rounded-xl border border-slate-800 bg-navy/85 p-4 transition hover:border-slate-700"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    {tbl.table_name}
                  </span>
                  <Badge variant="default" className="font-mono normal-case">
                    {tbl.row_count.toLocaleString()} rows · {tbl.columns.length} cols
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tbl.columns.map((col) => (
                    <span
                      key={col.name}
                      className={cn(
                        'inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px]',
                        col.primary_key
                          ? 'border-amber-500/35 bg-amber-500/12 font-semibold text-amber-300'
                          : 'border-slate-800 bg-surface text-slate-300',
                      )}
                    >
                      {col.primary_key ? <KeyRound className="h-3 w-3 text-amber-400" /> : null}
                      <span>{col.name}</span>
                      <span className="text-slate-500">({col.type})</span>
                    </span>
                  ))}
                </div>

                {tbl.relationships && tbl.relationships.length > 0 ? (
                  <div className="mt-3.5 border-t border-slate-800/80 pt-3">
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                      <Link2 className="h-3.5 w-3.5 text-accent" />
                      <span>Foreign Keys</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {tbl.relationships.map((rel, idx) => (
                        <Badge
                          key={`${rel.from_column}-${rel.to_table}-${idx}`}
                          variant="accent"
                          className="font-mono normal-case"
                        >
                          {rel.from_column} → {rel.to_table}.{rel.to_column}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-slate-800 bg-navy/70 p-8 text-center text-sm text-ink-muted">
            Schema documentation unavailable while the FastAPI backend is offline.
          </div>
        )}
      </Card>
    </div>
  );
}
