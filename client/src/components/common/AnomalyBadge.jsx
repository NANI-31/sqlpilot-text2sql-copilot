import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

const MONETARY_COL_RE =
  /(revenue|gmv|freight|price|payment_value|total_payment|total_spend|lifetime_spend|spend|^total$)/i;

function formatAnomalyNum(val, col) {
  const isMoney = MONETARY_COL_RE.test(String(col || ''));
  const num = Number(val);
  const formatted = Number.isFinite(num)
    ? num.toLocaleString('en-IN', {
        minimumFractionDigits: isMoney && !Number.isInteger(num) ? 2 : 0,
        maximumFractionDigits: isMoney ? 2 : 4,
      })
    : String(val);
  return isMoney ? `₹${formatted}` : formatted;
}

export default function AnomalyBadge({ iqrReport }) {
  if (!iqrReport) return null;

  const { has_anomalies, anomaly_count = 0, anomalies = [], summary_note = '' } = iqrReport;

  return (
    <Card
      className={cn(
        'p-4 sm:p-5',
        has_anomalies
          ? 'border-amber-500/35 bg-amber-500/8'
          : 'border-emerald-500/30 bg-emerald-500/8',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-lg border',
              has_anomalies
                ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
            )}
          >
            {has_anomalies ? (
              <AlertTriangle className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-ink">
              IQR Statistical Anomaly Monitor
            </h3>
          </div>
        </div>

        <Badge variant={has_anomalies ? 'warning' : 'success'}>
          {has_anomalies ? `${anomaly_count} Outlier(s) Flagged` : 'No IQR Outliers'}
        </Badge>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{summary_note}</p>

      {has_anomalies && anomalies.length > 0 ? (
        <div className="mt-3.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {anomalies.slice(0, 6).map((anom, idx) => (
            <div
              key={`${anom.column}-${anom.row_index}-${idx}`}
              className="rounded-lg border border-amber-500/25 bg-navy/85 px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="max-w-[220px] truncate text-sm font-semibold text-ink">
                  {anom.row_label}
                </span>
                <Badge variant="warning" className="font-mono">
                  {anom.direction} outlier
                </Badge>
              </div>
              <div className="mt-1.5 font-mono text-xs text-ink-muted">
                <span className="text-amber-300">{anom.column}</span> ={' '}
                <span className="font-semibold text-ink">
                  {formatAnomalyNum(anom.value, anom.column)}
                </span>{' '}
                <span className="text-slate-400">
                  (bounds [{formatAnomalyNum(anom.lower_bound, anom.column)},{' '}
                  {formatAnomalyNum(anom.upper_bound, anom.column)}])
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
