import { Database, Table2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

const DB_OPTIONS = [
  {
    id: 'olist_demo',
    label: 'olist_demo',
    subtitle: 'Brazilian E-Commerce Marketplace (9 tables)',
  },
  {
    id: 'chinook',
    label: 'chinook',
    subtitle: 'Digital Media Store & Invoices (11 tables)',
  },
];

export default function DatabaseSelector({
  selectedDb,
  onSelectDb,
  schemaInfo,
  showSchema,
  onToggleSchema,
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-accent" />
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Target Read-Only Warehouse
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DB_OPTIONS.map((db) => {
            const active = selectedDb === db.id;
            return (
              <button
                key={db.id}
                type="button"
                onClick={() => onSelectDb(db.id)}
                className={cn(
                  'cursor-pointer rounded-lg border px-3.5 py-2 text-left transition',
                  active
                    ? 'border-blue-300 bg-blue-50/70 text-ink shadow-2xs'
                    : 'border-slate-200 bg-canvas text-ink-muted hover:border-slate-300 hover:bg-surface hover:text-ink',
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-ink">{db.label}</span>
                  {active ? <Badge variant="accent">Active</Badge> : null}
                </div>
                <div className="mt-0.5 text-xs text-ink-muted">{db.subtitle}</div>
              </button>
            );
          })}

          <Button variant="secondary" size="sm" onClick={onToggleSchema} className="ml-1">
            <Table2 className="h-4 w-4 text-accent" />
            <span>{showSchema ? 'Hide Schema' : 'Inspect Schema'}</span>
          </Button>
        </div>
      </div>

      {showSchema && schemaInfo ? (
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {schemaInfo.tables?.map((tbl) => (
            <div
              key={tbl.table_name}
              className="rounded-lg border border-slate-200 bg-canvas p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-accent">
                  {tbl.table_name}
                </span>
                <Badge variant="default" className="font-mono">
                  {tbl.row_count.toLocaleString()} rows
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tbl.columns.slice(0, 7).map((col) => (
                  <span
                    key={col.name}
                    className={cn(
                      'rounded border px-1.5 py-0.5 font-mono text-[11px]',
                      col.primary_key
                        ? 'border-amber-200 bg-amber-50 font-semibold text-amber-800'
                        : 'border-slate-200 bg-surface text-ink-muted',
                    )}
                  >
                    {col.name}
                  </span>
                ))}
                {tbl.columns.length > 7 ? (
                  <span className="px-1 text-[11px] font-medium text-ink-muted">
                    +{tbl.columns.length - 7} more
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
