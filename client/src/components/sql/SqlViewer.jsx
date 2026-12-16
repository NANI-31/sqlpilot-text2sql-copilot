import { Check, Code2, Copy } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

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
    <Card className="space-y-3.5 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Code2 className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold text-ink">Generated Read-Only SQL</h3>
          {plannerMode ? (
            <Badge variant="accent" className="font-mono normal-case">
              {plannerMode}
            </Badge>
          ) : null}
          <Badge variant="default" className="font-mono normal-case">
            {executionMs.toFixed(2)} ms
          </Badge>
        </div>

        <Button variant="secondary" size="xs" onClick={handleCopy}>
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-success" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-ink-muted" />
              <span>Copy SQL</span>
            </>
          )}
        </Button>
      </div>

      {reasoning ? <p className="text-sm leading-relaxed text-ink-muted">{reasoning}</p> : null}

      <pre className="custom-scrollbar overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-navy p-4 font-mono text-xs leading-relaxed text-blue-100">
        {sql}
      </pre>

      {retrievedSchema.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="mr-1 text-xs font-medium text-ink-muted">FAISS Schema Context:</span>
          {retrievedSchema.map((item) => (
            <Badge
              key={item.table_name}
              variant="accent"
              className="font-mono normal-case"
            >
              {item.table_name} ({Number(item.score).toFixed(2)})
            </Badge>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
