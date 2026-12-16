import { Loader2, RefreshCw, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/lib/apiClient';

export function WarmupBanner() {
  const [phase, setPhase] = useState('checking');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    const slowTimer = window.setTimeout(() => {
      if (active) setPhase('waking');
    }, 1800);

    apiClient
      .get('/health')
      .then(() => {
        window.clearTimeout(slowTimer);
        if (active) setPhase('ready');
      })
      .catch(() => {
        window.clearTimeout(slowTimer);
        if (active) setPhase('offline');
      });

    return () => {
      active = false;
      window.clearTimeout(slowTimer);
    };
  }, [attempt]);

  if (phase === 'ready' || phase === 'checking') {
    return null;
  }

  return (
    <div
      className={
        phase === 'waking'
          ? 'border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800 sm:px-6'
          : 'border-b border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 sm:px-6'
      }
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          {phase === 'waking' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-warning" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-danger" />
          )}
          <span>
            {phase === 'waking'
              ? 'Waking up SQLPilot FastAPI backend... Initial FAISS model warmup may take a moment.'
              : 'Backend /health is unreachable right now. Start FastAPI on port 8000.'}
          </span>
        </div>

        <Button
          variant="secondary"
          size="xs"
          onClick={() => {
            setPhase('checking');
            setAttempt((n) => n + 1);
          }}
        >
          <RefreshCw className="h-3 w-3" />
          <span>Retry</span>
        </Button>
      </div>
    </div>
  );
}
