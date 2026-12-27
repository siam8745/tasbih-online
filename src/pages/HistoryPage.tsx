import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, History as HistoryIcon, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import type { CounterSession } from '../types';

type ReasonFilter = 'all' | CounterSession['reason'];

const REASON_LABELS: Record<CounterSession['reason'], string> = {
  completed: 'Completed round',
  reset: 'Reset saved',
  switch: 'Switched dhikr',
};

export function HistoryPage() {
  const { history, deleteHistorySession, clearHistory } = useApp();
  const [filter, setFilter] = useState<ReasonFilter>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const visible = useMemo(
    () => (filter === 'all' ? history : history.filter((s) => s.reason === filter)),
    [filter, history]
  );

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-5 py-8 lg:px-8 lg:py-10 space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
              History
            </h1>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              A session is saved when you finish a round, reset, or switch to another dhikr.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/stats"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-primary hover:bg-accent"
            >
              Statistics
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="cursor-pointer rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
              >
                Clear all
              </button>
            )}
          </div>
        </header>

        {history.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${history.length})` },
                { id: 'completed', label: 'Completed' },
                { id: 'reset', label: 'Resets' },
                { id: 'switch', label: 'Switches' },
              ] as { id: ReasonFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  filter === f.id
                    ? 'border-primary bg-accent text-primary'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {history.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border bg-card p-12 text-center">
            <HistoryIcon className="mx-auto h-9 w-9 text-muted-foreground/60" />
            <h2 className="mt-4 text-lg font-medium text-foreground">No sessions yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Finish a round, reset, or switch dhikr on the counter and it will appear here.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Open counter
            </Link>
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
            No sessions match this filter.
          </div>
        ) : (
          <div className="space-y-2.5">
            {visible.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-foreground truncate">{s.dhikrName}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        s.reason === 'completed'
                          ? 'bg-primary/15 text-primary'
                          : s.reason === 'reset'
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-accent text-foreground'
                      }`}
                    >
                      {REASON_LABELS[s.reason]}
                    </span>
                  </div>
                  <div className="font-arabic mt-1 text-lg text-foreground/80" dir="rtl" lang="ar">
                    {s.arabic}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                    {new Date(s.endedAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-end">
                    <div className="text-2xl font-semibold tabular-nums text-primary">
                      {s.count}
                    </div>
                    <div className="text-xs text-muted-foreground tabular-nums">of {s.target}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteHistorySession(s.id)}
                    aria-label={`Delete session ${s.dhikrName}`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear all history?"
        subtitle="All saved session records will be permanently deleted from this device."
      >
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setConfirmClear(false)}
            className="cursor-pointer rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              clearHistory();
              setConfirmClear(false);
            }}
            className="cursor-pointer rounded-xl bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:opacity-90"
          >
            Clear all
          </button>
        </div>
      </Modal>
    </AppShell>
  );
}
