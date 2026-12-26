import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

const MONETARY_COL_RE = /(revenue|gmv|freight|price|payment_value|total_payment|total_spend|lifetime_spend|spend|^total$)/i;

export default function AnomalyBadge({ iqrReport }) {
  if (!iqrReport) return null;

  const { has_anomalies, anomaly_count = 0, anomalies = [], summary_note = '' } = iqrReport;

  return (
    <Card
      className={cn(
        'p-4 sm:p-5',
        has_anomalies
          ? 'border-amber-200 bg-amber-50/40'
          : 'border-emerald-200 bg-emerald-50/35',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {has_anomalies ? (
            <AlertTriangle className="h-4 w-4 text-warning" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-success" />
          )}
          <h3 className="text-sm font-semibold text-ink">IQR Statistical Anomaly Monitor</h3>
        </div>

        <Badge variant={has_anomalies ? 'warning' : 'success'}>
          {has_anomalies ? `${anomaly_count} Outlier(s) Flagged` : 'No IQR Outliers'}
        </Badge>
      </div>

      <p className="mt-2 text-sm text-ink-muted">{summary_note}</p>

      {has_anomalies && anomalies.length > 0 ? (
        <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {anomalies.slice(0, 6).map((anom, idx) => (
            <div
              key={`${anom.column}-${anom.row_index}-${idx}`}
              className="rounded-lg border border-amber-200/80 bg-surface px-3.5 py-2.5 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="max-w-[200px] truncate text-sm font-semibold text-ink">
                  {anom.row_label}
                </span>
                <Badge variant="warning" className="font-mono">
                  {anom.direction} outlier
                </Badge>
              </div>
              <div className="mt-1.5 font-mono text-xs text-ink-muted">
                {anom.column} = {MONETARY_COL_RE.test(anom.column) ? '₹' : ''}{Number(anom.value).toLocaleString('en-IN')} (bounds [{MONETARY_COL_RE.test(anom.column) ? '₹' : ''}{anom.lower_bound},{' '}
                {MONETARY_COL_RE.test(anom.column) ? '₹' : ''}{anom.upper_bound}])
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
