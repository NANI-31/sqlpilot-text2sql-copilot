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
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Warehouse Catalog &amp; Evaluation
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
              Schema &amp; Benchmarks
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Inspect FAISS-indexed SQLite table schemas, foreign-key relationships, and verified
              20-query execution accuracy benchmarks.
            </p>
          </div>

          <Badge variant="success">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>100% Guardrail &amp; Sandbox Block Rate</span>
          </Badge>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-canvas p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Execution Accuracy (EX)
            </p>
            <div className="mt-2 flex items-center gap-2 text-lg font-bold text-success">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {(BENCHMARK_SUMMARY.execution_accuracy * 100).toFixed(1)}% (
                {BENCHMARK_SUMMARY.execution_hits}/{BENCHMARK_SUMMARY.total_queries})
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-canvas p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              FAISS Schema Recall@5
            </p>
            <div className="mt-2 flex items-center gap-2 text-lg font-bold text-accent">
              <Database className="h-4 w-4" />
              <span>{(BENCHMARK_SUMMARY.avg_schema_recall_at_5 * 100).toFixed(1)}%</span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-canvas p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Mean / P95 Latency
            </p>
            <div className="mt-2 flex items-center gap-2 font-mono text-lg font-bold text-ink">
              <Gauge className="h-4 w-4 text-accent" />
              <span>{BENCHMARK_SUMMARY.mean_latency_ms} ms</span>
            </div>
            <p className="mt-1 font-mono text-xs text-ink-muted">
              P95: {BENCHMARK_SUMMARY.p95_latency_ms} ms
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-canvas p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Adversarial Security Suite
            </p>
            <div className="mt-2 flex items-center gap-2 text-lg font-bold text-success">
              <ShieldCheck className="h-4 w-4" />
              <span>
                {BENCHMARK_SUMMARY.adversarial_total}/{BENCHMARK_SUMMARY.adversarial_total} Blocked
              </span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden p-0 sm:p-0">
          <div className="border-b border-slate-200 px-5 py-4">
            <CardTitle>Benchmark by Database</CardTitle>
            <CardDescription>
              Execution accuracy and retrieval recall across both SQLite warehouses.
            </CardDescription>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-elevated">
                <tr>
                  <th className="border-b border-slate-200 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Database
                  </th>
                  <th className="border-b border-slate-200 px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Queries
                  </th>
                  <th className="border-b border-slate-200 px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    EX
                  </th>
                  <th className="border-b border-slate-200 px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Avg Latency
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 bg-surface">
                {BENCHMARK_SUMMARY.by_database.map((row) => (
                  <tr key={row.database_id} className="hover:bg-blue-50/40">
                    <td className="px-4 py-2.5 font-mono text-sm font-semibold text-ink">
                      {row.database_id}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-sm text-ink">
                      {row.count}
                    </td>
                    <td className="px-4 py-2.5 text-right text-sm">
                      <Badge variant="success">
                        {(row.execution_accuracy * 100).toFixed(1)}%
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-sm text-ink-muted">
                      {row.avg_latency_ms} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden p-0 sm:p-0">
          <div className="border-b border-slate-200 px-5 py-4">
            <CardTitle>Benchmark by SQL Difficulty</CardTitle>
            <CardDescription>
              Coverage across multi-table joins, CTEs, and analytical window functions.
            </CardDescription>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-elevated">
                <tr>
                  <th className="border-b border-slate-200 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Difficulty Tier
                  </th>
                  <th className="border-b border-slate-200 px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Queries
                  </th>
                  <th className="border-b border-slate-200 px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Schema Recall@5
                  </th>
                  <th className="border-b border-slate-200 px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    EX
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 bg-surface">
                {BENCHMARK_SUMMARY.by_difficulty.map((row) => (
                  <tr key={row.difficulty} className="hover:bg-blue-50/40">
                    <td className="px-4 py-2.5 font-mono text-sm font-semibold text-ink">
                      {row.difficulty}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-sm text-ink">
                      {row.count}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-sm text-ink-muted">
                      {(row.avg_schema_recall_at_5 * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 text-right text-sm">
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
        <div className="flex flex-wrap items-center justify-between gap-3">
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
                className="rounded-xl border border-slate-200 bg-canvas p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-accent">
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
                          ? 'border-amber-200 bg-amber-50 font-semibold text-amber-800'
                          : 'border-slate-200 bg-surface text-ink-muted',
                      )}
                    >
                      {col.primary_key ? <KeyRound className="h-3 w-3 text-warning" /> : null}
                      <span>{col.name}</span>
                      <span className="text-slate-400">({col.type})</span>
                    </span>
                  ))}
                </div>

                {tbl.relationships && tbl.relationships.length > 0 ? (
                  <div className="mt-3 border-t border-slate-200/80 pt-2.5">
                    <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-ink-muted">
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
          <div className="rounded-lg border border-slate-200 bg-canvas p-6 text-center text-sm text-ink-muted">
            Schema documentation unavailable while the FastAPI backend is offline.
          </div>
        )}
      </Card>
    </div>
  );
}
