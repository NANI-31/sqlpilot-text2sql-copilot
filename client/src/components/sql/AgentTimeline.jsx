import { ChevronDown, ChevronRight, GitBranch, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

const PIPELINE_NODES = [
  'guardrail_gate',
  'schema_retriever',
  'sql_planner_executor',
  'analytics_synthesizer',
];

function extractNodeTag(step) {
  const lower = String(step || '').toLowerCase();
  return PIPELINE_NODES.find((node) => lower.includes(node)) || null;
}

export default function AgentTimeline({
  trace = [],
  retryCount = 0,
  guardrailAllowed = true,
}) {
  const [expanded, setExpanded] = useState(true);

  if (!trace || trace.length === 0) return null;

  return (
    <Card className="flex h-full flex-col overflow-hidden p-0 sm:p-0">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-elevated/60 px-4 py-3.5 text-left transition hover:bg-elevated sm:px-5"
      >
        <div className="flex items-center gap-2">
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-ink-muted" />
          ) : (
            <ChevronRight className="h-4 w-4 text-ink-muted" />
          )}
          <GitBranch className="h-4 w-4 text-accent" />
          <span className="font-display text-sm font-semibold text-ink">
            LangGraph Pipeline
          </span>
          <Badge variant="default" className="font-mono normal-case">
            {trace.length} steps
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {retryCount > 0 ? (
            <Badge variant="warning">
              <RefreshCw className="h-3 w-3" />
              <span>
                {retryCount} {retryCount === 1 ? 'retry' : 'retries'}
              </span>
            </Badge>
          ) : null}
          <Badge variant={guardrailAllowed ? 'success' : 'danger'}>
            {guardrailAllowed ? (
              <>
                <ShieldCheck className="h-3 w-3" />
                <span>Read-Only Verified</span>
              </>
            ) : (
              <>
                <ShieldAlert className="h-3 w-3" />
                <span>Guardrail Blocked</span>
              </>
            )}
          </Badge>
        </div>
      </button>

      {expanded ? (
        <div className="flex-1 bg-navy/55 px-4 py-4 sm:px-5">
          <div className="mb-3.5 flex flex-wrap gap-1.5">
            {PIPELINE_NODES.map((node) => {
              const seen = trace.some((s) => String(s).toLowerCase().includes(node));
              return (
                <span
                  key={node}
                  className={cn(
                    'rounded border px-2 py-0.5 font-mono text-[10px] font-medium transition',
                    seen
                      ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300'
                      : 'border-slate-800 bg-surface/60 text-slate-500',
                  )}
                >
                  {node}
                </span>
              );
            })}
          </div>

          <ol className="relative space-y-3.5 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-px before:bg-slate-800">
            {trace.map((step, idx) => {
              const isBlocked = step.includes('BLOCKED') || step.includes('FAILED');
              const nodeTag = extractNodeTag(step);
              return (
                <li key={idx} className="relative flex items-start gap-3 pl-0.5">
                  <span
                    className={cn(
                      'relative z-10 mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold',
                      isBlocked
                        ? 'border-rose-500/60 bg-rose-500/20 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.45)]'
                        : 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.35)]',
                    )}
                  >
                    {idx + 1}
                  </span>

                  <div className="min-w-0 flex-1 rounded-lg border border-slate-800/90 bg-surface/80 px-3 py-2">
                    {nodeTag ? (
                      <div className="mb-1 flex items-center gap-1.5">
                        <span
                          className={cn(
                            'font-mono text-[10px] font-semibold uppercase tracking-wider',
                            isBlocked ? 'text-rose-400' : 'text-accent',
                          )}
                        >
                          {nodeTag}
                        </span>
                      </div>
                    ) : null}
                    <p
                      className={cn(
                        'break-words font-mono text-xs leading-relaxed',
                        isBlocked ? 'text-rose-200' : 'text-slate-200',
                      )}
                    >
                      {step}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}
    </Card>
  );
}
