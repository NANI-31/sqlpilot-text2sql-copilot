import { ChevronDown, ChevronRight, GitBranch, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

export default function AgentTimeline({
  trace = [],
  retryCount = 0,
  guardrailAllowed = true,
}) {
  const [expanded, setExpanded] = useState(true);

  if (!trace || trace.length === 0) return null;

  return (
    <Card className="overflow-hidden p-0 sm:p-0">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 bg-surface px-4 py-3.5 text-left transition hover:bg-canvas/70 sm:px-5"
      >
        <div className="flex items-center gap-2.5">
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-ink-muted" />
          ) : (
            <ChevronRight className="h-4 w-4 text-ink-muted" />
          )}
          <GitBranch className="h-4 w-4 text-accent" />
          <span className="text-sm font-semibold text-ink">
            LangGraph Node Execution Timeline
          </span>
          <Badge variant="default">{trace.length} steps</Badge>
        </div>

        <div className="flex items-center gap-2">
          {retryCount > 0 ? (
            <Badge variant="warning">
              <RefreshCw className="h-3 w-3" />
              <span>
                {retryCount} {retryCount === 1 ? 'retry' : 'retries'}
              </span>
            </Badge>
          ) : null}
          <Badge variant={guardrailAllowed ? 'success' : 'danger'}>
            {guardrailAllowed ? 'Read-Only Verified' : 'Guardrail Blocked'}
          </Badge>
        </div>
      </button>

      {expanded ? (
        <div className="space-y-2.5 border-t border-slate-200 bg-canvas/50 px-4 py-3.5 sm:px-5">
          {trace.map((step, idx) => {
            const isBlocked = step.includes('BLOCKED') || step.includes('FAILED');
            return (
              <div key={idx} className="flex items-start gap-3">
                <div
                  className={cn(
                    'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                    isBlocked ? 'bg-danger' : 'bg-accent',
                  )}
                />
                <div className="break-words font-mono text-xs leading-relaxed text-ink-muted">
                  <span className="mr-2 text-slate-400">[{idx + 1}]</span>
                  <span className="text-ink">{step}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </Card>
  );
}
