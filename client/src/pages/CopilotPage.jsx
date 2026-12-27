import {
  Activity,
  AlertOctagon,
  Command,
  Play,
  ShieldAlert,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import AnomalyBadge from '@/components/common/AnomalyBadge';
import AgentTimeline from '@/components/sql/AgentTimeline';
import DatabaseSelector from '@/components/sql/DatabaseSelector';
import ResultTable from '@/components/sql/ResultTable';
import SqlViewer from '@/components/sql/SqlViewer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { askAnalyst, fetchPresets } from '@/lib/apiClient';
import { cn } from '@/lib/cn';

export default function CopilotPage({
  selectedDb,
  onSelectDb,
  schemaInfo,
  health,
}) {
  const [question, setQuestion] = useState(
    'Which English product categories generated the highest total item revenue and freight cost in Olist?',
  );
  const [presetsData, setPresetsData] = useState({ presets: {}, security_test: null });
  const [showSchema, setShowSchema] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchPresets()
      .then(setPresetsData)
      .catch(() => {});
  }, []);

  const handleDbSwitch = (dbId) => {
    onSelectDb(dbId);
    const dbPresets = presetsData.presets?.[dbId] || [];
    if (dbPresets.length > 0) {
      setQuestion(dbPresets[0].question);
    }
    setResult(null);
    setApiError('');
  };

  const executeQuery = async (overrideQuestion) => {
    const q = (overrideQuestion ?? question).trim();
    if (!q) return;
    if (overrideQuestion !== undefined) {
      setQuestion(overrideQuestion);
    }
    setLoading(true);
    setApiError('');
    try {
      const response = await askAnalyst({
        question: q,
        databaseId: selectedDb,
        maxRetries: 3,
      });
      setResult(response);
    } catch (err) {
      setApiError(
        err?.response?.data?.detail ||
          err?.message ||
          'Failed to connect to SQLPilot FastAPI backend.',
      );
    } finally {
      setLoading(false);
    }
  };

  const activePresets = presetsData.presets?.[selectedDb] || [];
  const securityPreset = presetsData.security_test;
  const isOnline = health?.status === 'ok';
  const isAlertBrief = result && (!result.guardrail_allowed || result.abstained);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
              Multi-Agent Text-to-SQL Console
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Query Studio
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-ink-muted">
            Stateful LangGraph SQL planning with FAISS schema retrieval, read-only SQLite
            execution, and 1.5× IQR anomaly detection.
          </p>
        </div>

        <Badge variant={isOnline ? 'success' : 'danger'} className="px-3 py-1">
          <Activity className="h-3.5 w-3.5" />
          <span>
            {isOnline
              ? `FastAPI + FAISS Online · ${health.indexed_tables} Indexed Tables`
              : 'FastAPI Offline'}
          </span>
        </Badge>
      </div>

      <DatabaseSelector
        selectedDb={selectedDb}
        onSelectDb={handleDbSwitch}
        schemaInfo={schemaInfo}
        showSchema={showSchema}
        onToggleSchema={() => setShowSchema((prev) => !prev)}
      />

      <Card className="space-y-4 border-slate-800 bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="nl-query"
            className="flex items-center gap-2 font-display text-sm font-semibold text-ink"
          >
            <Terminal className="h-4 w-4 text-accent" />
            <span>Natural-Language Query Composer</span>
          </label>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded border border-slate-700/80 bg-navy px-2 py-0.5 font-mono text-[11px] text-ink-muted">
              <Command className="h-3 w-3 text-accent" />
              Ctrl+Enter
            </span>
            <Badge variant="default" className="hidden font-mono normal-case sm:inline-flex">
              PRAGMA query_only=ON · LIMIT 500
            </Badge>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-navy/90 p-1 transition focus-within:border-cyan-500/60 focus-within:shadow-[0_0_0_3px_rgba(6,182,212,0.12)]">
          <textarea
            id="nl-query"
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                executeQuery();
              }
            }}
            placeholder="Ask an analytical question involving multi-table joins, CTEs, rankings, or SLA trends..."
            className="custom-scrollbar w-full resize-y rounded-lg bg-transparent p-3 font-sans text-sm text-ink placeholder-slate-500 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {activePresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => executeQuery(preset.question)}
                  className="cursor-pointer rounded-md border border-slate-800 bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted transition hover:border-cyan-500/45 hover:bg-elevated hover:text-cyan-300"
                >
                  {preset.label}
                </button>
              ))}

              {securityPreset ? (
                <button
                  type="button"
                  onClick={() => executeQuery(securityPreset.question)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rose-500/35 bg-rose-500/12 px-2.5 py-1 text-xs font-semibold text-rose-300 transition hover:border-rose-500/65 hover:bg-rose-500/20"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                  <span>{securityPreset.label}</span>
                </button>
              ) : null}
            </div>

            <Button
              variant="primary"
              size="md"
              disabled={loading || !question.trim()}
              onClick={() => executeQuery()}
              className="ml-auto shrink-0"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{loading ? 'Running Agents...' : 'Run SQLPilot'}</span>
            </Button>
          </div>
        </div>
      </Card>

      {apiError ? (
        <Card className="flex items-start gap-3 border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200 sm:p-4">
          <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
          <div>{apiError}</div>
        </Card>
      ) : null}

      {result ? (
        <div className="space-y-5">
          <Card
            className={cn(
              'p-4 sm:p-5',
              isAlertBrief
                ? 'border-rose-500/45 bg-rose-950/25 shadow-[0_0_28px_-12px_rgba(244,63,94,0.45)]'
                : 'border-cyan-500/40 bg-cyan-950/20 shadow-[0_0_28px_-12px_rgba(6,182,212,0.45)]',
            )}
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles
                  className={cn(
                    'h-4 w-4',
                    isAlertBrief ? 'text-rose-400' : 'text-accent',
                  )}
                />
                <Badge variant={isAlertBrief ? 'danger' : 'accent'}>
                  {result.guardrail_allowed
                    ? result.abstained
                      ? 'Abstention Notice'
                      : 'Executive Analyst Brief'
                    : 'Security Guardrail Triggered'}
                </Badge>
              </div>
              <span className="font-mono text-xs text-ink-muted">
                db={result.database_id} · risk={result.guardrail_risk}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-100">
              {result.executive_summary}
            </p>
          </Card>

          {result.guardrail_allowed ? (
            <>
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                <div className="xl:col-span-5">
                  <AgentTimeline
                    trace={result.trace}
                    retryCount={result.retry_count}
                    guardrailAllowed={result.guardrail_allowed}
                  />
                </div>
                <div className="xl:col-span-7">
                  <SqlViewer
                    sql={result.executed_sql || result.planned_sql}
                    reasoning={result.plan_reasoning}
                    plannerMode={result.planner_mode}
                    executionMs={result.execution_ms}
                    retrievedSchema={result.retrieved_schema}
                  />
                </div>
              </div>

              <AnomalyBadge iqrReport={result.iqr_report} />

              <ResultTable
                columns={result.columns}
                rows={result.rows}
                rowCount={result.row_count}
                truncated={result.truncated}
              />
            </>
          ) : (
            <AgentTimeline
              trace={result.trace}
              retryCount={result.retry_count}
              guardrailAllowed={result.guardrail_allowed}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
