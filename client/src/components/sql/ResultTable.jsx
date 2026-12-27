import { Download, Table } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

const MONETARY_COL_RE =
  /(revenue|gmv|freight|price|payment_value|total_payment|total_spend|lifetime_spend|spend|^total$)/i;

function formatCellNumber(val, col) {
  const isMoney = MONETARY_COL_RE.test(String(col || ''));
  const formatted =
    Number.isInteger(val) && !isMoney
      ? val.toLocaleString('en-IN')
      : Number(val).toLocaleString('en-IN', {
          minimumFractionDigits: isMoney ? 2 : 0,
          maximumFractionDigits: isMoney ? 2 : 4,
        });
  return isMoney ? `₹${formatted}` : formatted;
}

export default function ResultTable({
  columns = [],
  rows = [],
  rowCount = 0,
  truncated = false,
}) {
  if (!columns.length) return null;

  const handleDownloadCsv = () => {
    const header = columns.join(',');
    const body = rows
      .map((r) =>
        columns
          .map((c) => {
            const raw = r[c] ?? '';
            const escaped = String(raw).replace(/"/g, '""');
            return `"${escaped}"`;
          })
          .join(','),
      )
      .join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sqlpilot_results.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="overflow-hidden p-0 sm:p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-elevated/50 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <Table className="h-4 w-4 text-success" />
          <h3 className="font-display text-sm font-semibold text-ink">Query Result Set</h3>
          <Badge variant="default" className="font-mono normal-case">
            {rowCount} row(s)
          </Badge>
          {truncated ? <Badge variant="warning">Capped at LIMIT 500</Badge> : null}
        </div>

        {rows.length > 0 ? (
          <Button variant="secondary" size="xs" onClick={handleDownloadCsv}>
            <Download className="h-3.5 w-3.5 text-accent" />
            <span>Export CSV</span>
          </Button>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <div className="p-8 text-center text-sm text-ink-muted">
          Query succeeded with 0 matching rows.
        </div>
      ) : (
        <div className="custom-scrollbar max-h-[440px] overflow-auto">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-10 bg-elevated shadow-[0_1px_0_0_rgba(30,41,59,1)]">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col}
                    className="whitespace-nowrap border-b border-slate-800 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200/90"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((row, idx) => (
                <tr
                  key={idx}
                  className="odd:bg-surface even:bg-navy/35 transition-colors hover:bg-cyan-500/10"
                >
                  {columns.map((col) => {
                    const val = row[col];
                    const isNum = typeof val === 'number';
                    return (
                      <td
                        key={col}
                        className={cn(
                          'whitespace-nowrap px-4 py-2.5 text-sm',
                          isNum
                            ? 'text-right font-mono tabular-nums text-slate-100'
                            : 'text-slate-200',
                        )}
                      >
                        {val === null || val === undefined ? (
                          <span className="font-mono text-xs italic text-slate-500">NULL</span>
                        ) : isNum ? (
                          formatCellNumber(val, col)
                        ) : (
                          String(val)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
