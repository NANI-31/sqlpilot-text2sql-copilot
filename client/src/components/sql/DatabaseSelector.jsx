import { ChevronDown, ChevronUp, Database, KeyRound, Layers, Table2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

const DB_OPTIONS = [
  {
    id: 'olist_demo',
    label: 'olist_demo',
    tablesCount: 9,
    domain: 'Brazilian E-Commerce Marketplace',
    meta: 'Orders, items, sellers, payments & reviews',
  },
  {
    id: 'chinook',
    label: 'chinook',
    tablesCount: 11,
    domain: 'Digital Media Store & Invoices',
    meta: 'Artists, albums, tracks, playlists & billing',
  },
];

export default function DatabaseSelector({
  selectedDb,
  onSelectDb,
  schemaInfo,
  showSchema,
  onToggleSchema,
}) {
  const totalRows = schemaInfo?.tables?.reduce(
    (sum, tbl) => sum + (tbl.row_count || 0),
    0,
  );

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-cyan-500/30 bg-cyan-500/10 text-accent">
            <Database className="h-3.5 w-3.5" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-ink">
              Target Read-Only Warehouse
            </span>
            <p className="text-xs text-ink-muted">
              Select a FAISS-indexed SQLite catalog for grounded SQL generation
            </p>
          </div>
        </div>

        <Button variant="secondary" size="sm" onClick={onToggleSchema}>
          <Table2 className="h-4 w-4 text-accent" />
          <span>{showSchema ? 'Hide Schema Drawer' : 'Warehouse Schema'}</span>
          {showSchema ? (
            <ChevronUp className="h-3.5 w-3.5 text-ink-muted" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
          )}
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {DB_OPTIONS.map((db) => {
          const active = selectedDb === db.id;
          return (
            <button
              key={db.id}
              type="button"
              onClick={() => onSelectDb(db.id)}
              className={cn(
                'group cursor-pointer rounded-xl border p-3.5 text-left transition-all',
                active
                  ? 'border-cyan-500/60 bg-cyan-500/10 shadow-[0_0_24px_-8px_rgba(6,182,212,0.55)]'
                  : 'border-slate-800 bg-navy/60 hover:border-slate-700 hover:bg-elevated/70',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full transition',
                      active
                        ? 'bg-accent shadow-[0_0_8px_rgba(6,182,212,0.9)]'
                        : 'bg-slate-600 group-hover:bg-slate-400',
                    )}
                  />
                  <span className="font-mono text-sm font-semibold text-ink">
                    {db.label}
                  </span>
                  <Badge variant={active ? 'accent' : 'default'} className="font-mono normal-case">
                    {db.tablesCount} tables
                  </Badge>
                </div>

                {active && totalRows ? (
                  <span className="flex items-center gap-1 font-mono text-[11px] text-cyan-300">
                    <Layers className="h-3 w-3" />
                    {totalRows.toLocaleString()} rows
                  </span>
                ) : active ? (
                  <Badge variant="accent">Active</Badge>
                ) : null}
              </div>

              <div className="mt-2 text-xs font-medium text-ink">{db.domain}</div>
              <div className="mt-0.5 text-[11px] text-ink-muted">{db.meta}</div>
            </button>
          );
        })}
      </div>

      {showSchema && schemaInfo ? (
        <div className="mt-4 border-t border-slate-800 pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {selectedDb} · {schemaInfo.tables?.length || 0} Tables Introspected
            </span>
            <span className="font-mono text-[11px] text-ink-muted">
              Gold badges indicate Primary Keys
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {schemaInfo.tables?.map((tbl) => (
              <div
                key={tbl.table_name}
                className="rounded-lg border border-slate-800 bg-navy/85 p-3 transition hover:border-slate-700"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs font-semibold text-cyan-300">
                    {tbl.table_name}
                  </span>
                  <Badge variant="default" className="font-mono normal-case">
                    {tbl.row_count.toLocaleString()} rows
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tbl.columns.slice(0, 7).map((col) => (
                    <span
                      key={col.name}
                      className={cn(
                        'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px]',
                        col.primary_key
                          ? 'border-amber-500/35 bg-amber-500/12 font-semibold text-amber-300'
                          : 'border-slate-800 bg-surface text-ink-muted',
                      )}
                    >
                      {col.primary_key ? <KeyRound className="h-2.5 w-2.5 text-amber-400" /> : null}
                      <span>{col.name}</span>
                    </span>
                  ))}
                  {tbl.columns.length > 7 ? (
                    <span className="px-1 py-0.5 font-mono text-[11px] text-slate-400">
                      +{tbl.columns.length - 7} more
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
