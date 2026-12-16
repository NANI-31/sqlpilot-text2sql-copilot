import {
  Activity,
  AlertOctagon,
  Play,
  ShieldAlert,
  Sparkles,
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

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Multi-Agent Text-to-SQL Console
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
              BI Analyst Copilot
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Stateful LangGraph SQL planning with FAISS schema retrieval, read-only SQLite
              execution, and 1.5x IQR anomaly detection.
            </p>
          </div>

          <Badge variant={isOnline ? 'success' : 'danger'}>
            <Activity className="h-3.5 w-3.5" />
            <span>
              {isOnline
                ? `API Online · ${health.indexed_tables} Indexed Tables`
                : 'API Offline'}
            </span>
          </Badge>
        </div>
      </Card>

      <DatabaseSelector
        selectedDb={selectedDb}
        onSelectDb={handleDbSwitch}
        schemaInfo={schemaInfo}
        showSchema={showSchema}
        onToggleSchema={() => setShowSchema((prev) => !prev)}
      />

      <Card className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="nl-query"
            className="flex items-center gap-2 text-sm font-semibold text-ink"
          >
            <Sparkles className="h-4 w-4 text-accent" />
            <span>Ask an Analytical Business Question</span>
          </label>
          <Badge variant="default" className="font-mono normal-case">
            PRAGMA query_only=ON · LIMIT 500
          </Badge>
        </div>

        <textarea
          id="nl-query"
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              executeQuery();
            }
          }}
          placeholder="Ask a question involving joins, CTEs, rankings, or SLA trends..."
          className="w-full rounded-lg border border-slate-200 bg-canvas p-3 text-sm text-ink placeholder-slate-400 transition focus:border-accent focus:bg-surface focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {activePresets.map((preset) => (
              <Button
                key={preset.id}
                variant="secondary"
                size="xs"
                onClick={() => executeQuery(preset.question)}
              >
                {preset.label}
              </Button>
            ))}

            {securityPreset ? (
              <Button
                variant="danger"
                size="xs"
                onClick={() => executeQuery(securityPreset.question)}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>{securityPreset.label}</span>
              </Button>
            ) : null}
          </div>

          <Button
            variant="primary"
            size="md"
            disabled={loading || !question.trim()}
            onClick={() => executeQuery()}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{loading ? 'Running Agents...' : 'Run SQLPilot'}</span>
          </Button>
        </div>
      </Card>

      {apiError ? (
        <Card className="flex items-start gap-3 border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-800 sm:p-4">
          <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
          <div>{apiError}</div>
        </Card>
      ) : null}

      {result ? (
        <div className="space-y-5">
          <Card
            className={cn(
              'p-4 sm:p-5',
              !result.guardrail_allowed || result.abstained
                ? 'border-rose-200 bg-rose-50/50'
                : 'border-blue-200 bg-blue-50/35',
            )}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant={
                  !result.guardrail_allowed || result.abstained ? 'danger' : 'accent'
                }
              >
                {result.guardrail_allowed
                  ? result.abstained
                    ? 'Abstention Notice'
                    : 'Executive Analyst Brief'
                  : 'Security Guardrail Triggered'}
              </Badge>
              <span className="font-mono text-xs text-ink-muted">
                db={result.database_id} · risk={result.guardrail_risk}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-ink">
              {result.executive_summary}
            </p>
          </Card>

          <AgentTimeline
            trace={result.trace}
            retryCount={result.retry_count}
            guardrailAllowed={result.guardrail_allowed}
          />

          {result.guardrail_allowed ? (
            <>
              <AnomalyBadge iqrReport={result.iqr_report} />
              <SqlViewer
                sql={result.executed_sql || result.planned_sql}
                reasoning={result.plan_reasoning}
                plannerMode={result.planner_mode}
                executionMs={result.execution_ms}
                retrievedSchema={result.retrieved_schema}
              />
              <ResultTable
                columns={result.columns}
                rows={result.rows}
                rowCount={result.row_count}
                truncated={result.truncated}
              />
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
