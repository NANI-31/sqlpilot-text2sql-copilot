import { Check, Code2, Copy, DatabaseZap, Terminal } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const SQL_TOKEN_RE =
  /(--[^\n]*|'(?:''|[^'])*'|\b(?:SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|ON|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|WITH|AS|AND|OR|NOT|IN|IS|NULL|CASE|WHEN|THEN|ELSE|END|OVER|PARTITION|ROWS|RANGE|BETWEEN|UNBOUNDED|PRECEDING|FOLLOWING|CURRENT|ROW|DISTINCT|UNION|ALL|DESC|ASC|CAST|COALESCE|COUNT|SUM|AVG|MIN|MAX|ROUND|STRFTIME|ROW_NUMBER|RANK|DENSE_RANK|LAG|LEAD|NULLIF|IFNULL|LIKE|GLOB|EXISTS)\b|\b\d+(?:\.\d+)?\b)/gi;

const SQL_KEYWORD_SET = new Set([
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER',
  'CROSS', 'ON', 'GROUP', 'BY', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET', 'WITH',
  'AS', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'CASE', 'WHEN', 'THEN', 'ELSE',
  'END', 'OVER', 'PARTITION', 'ROWS', 'RANGE', 'BETWEEN', 'UNBOUNDED',
  'PRECEDING', 'FOLLOWING', 'CURRENT', 'ROW', 'DISTINCT', 'UNION', 'ALL',
  'DESC', 'ASC', 'LIKE', 'GLOB', 'EXISTS',
]);

const SQL_FUNC_SET = new Set([
  'CAST', 'COALESCE', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'STRFTIME',
  'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'LAG', 'LEAD', 'NULLIF', 'IFNULL',
]);

function renderHighlightedSql(sql) {
  const parts = String(sql).split(SQL_TOKEN_RE);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('--')) {
      return (
        <span key={idx} className="italic text-slate-500">
          {part}
        </span>
      );
    }
    if (part.startsWith("'")) {
      return (
        <span key={idx} className="text-emerald-300">
          {part}
        </span>
      );
    }
    if (/^\d+(?:\.\d+)?$/.test(part)) {
      return (
        <span key={idx} className="text-amber-300">
          {part}
        </span>
      );
    }
    const upper = part.toUpperCase();
    if (SQL_KEYWORD_SET.has(upper)) {
      return (
        <span key={idx} className="font-semibold text-cyan-300">
          {part}
        </span>
      );
    }
    if (SQL_FUNC_SET.has(upper)) {
      return (
        <span key={idx} className="text-violet-300">
          {part}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export default function SqlViewer({
  sql = '',
  reasoning = '',
  plannerMode = '',
  executionMs = 0,
  retrievedSchema = [],
}) {
  const [copied, setCopied] = useState(false);

  if (!sql) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card className="flex h-full flex-col justify-between space-y-4 p-4 sm:p-5">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Code2 className="h-4 w-4 text-accent" />
            <h3 className="font-display text-sm font-semibold text-ink">
              Generated Read-Only SQL
            </h3>
            {plannerMode ? (
              <Badge variant="accent" className="font-mono normal-case">
                {plannerMode}
              </Badge>
            ) : null}
            <Badge variant="default" className="font-mono normal-case">
              {Number(executionMs || 0).toFixed(2)} ms
            </Badge>
          </div>

          <Button variant="secondary" size="xs" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-success" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-ink-muted" />
                <span>Copy SQL</span>
              </>
            )}
          </Button>
        </div>

        {reasoning ? (
          <p className="rounded-lg border border-slate-800/80 bg-navy/45 px-3.5 py-2.5 text-sm leading-relaxed text-ink-muted">
            {reasoning}
          </p>
        ) : null}

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-navy shadow-inner">
          <div className="flex items-center justify-between border-b border-slate-800/90 bg-elevated/70 px-3.5 py-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              <span className="ml-2 flex items-center gap-1.5 font-mono text-[11px] font-medium text-ink-muted">
                <Terminal className="h-3 w-3 text-accent" />
                <span>query.sql</span>
              </span>
            </div>
            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              SELECT · READ-ONLY
            </span>
          </div>

          <pre className="custom-scrollbar max-h-[340px] overflow-x-auto whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{renderHighlightedSql(sql)}</code>
          </pre>
        </div>
      </div>

      {retrievedSchema.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-3">
          <span className="mr-1 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <DatabaseZap className="h-3.5 w-3.5 text-accent" />
            <span>FAISS Schema Context:</span>
          </span>
          {retrievedSchema.map((item) => (
            <Badge
              key={item.table_name}
              variant="accent"
              className="font-mono normal-case"
            >
              {item.table_name}
            </Badge>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
