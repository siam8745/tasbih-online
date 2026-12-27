import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function StatsPage() {
  const { history, counter, activeDhikr } = useApp();

  const stats = useMemo(() => {
    const todayKey = dayKey(Date.now());
    const dailyTotals = new Map<string, number>();
    const dhikrTotals = new Map<string, { name: string; arabic: string; total: number; sessions: number }>();

    // Deduplicate milestone completed checkpoints within the same session (same dhikrId + startedAt)
    const bySessionStart = new Map<
      string,
      { dhikrId: string; dhikrName: string; arabic: string; peak: number; rounds: number; endedAt: number; startedAt: number }
    >();
    for (const s of history) {
      const k = `${s.dhikrId}:${s.startedAt}`;
      const existing = bySessionStart.get(k);
      if (!existing) {
        bySessionStart.set(k, {
          dhikrId: s.dhikrId,
          dhikrName: s.dhikrName,
          arabic: s.arabic,
          peak: s.count,
          rounds: s.completedRounds,
          endedAt: s.endedAt,
          startedAt: s.startedAt,
        });
      } else {
        existing.peak = Math.max(existing.peak, s.count);
        existing.rounds = Math.max(existing.rounds, s.completedRounds);
        existing.endedAt = Math.max(existing.endedAt, s.endedAt);
      }
    }

    let savedTotal = 0;
    let savedRounds = 0;

    for (const s of bySessionStart.values()) {
      // Skip live session (active count is added directly below so ongoing milestones never double-count)
      if (s.dhikrId === counter.activeDhikrId && s.startedAt === counter.sessionStartedAt && counter.count > 0) {
        continue;
      }

      savedTotal += s.peak;
      savedRounds += s.rounds;
      const dk = dayKey(s.endedAt);
      dailyTotals.set(dk, (dailyTotals.get(dk) || 0) + s.peak);

      const dt = dhikrTotals.get(s.dhikrId) || {
        name: s.dhikrName,
        arabic: s.arabic,
        total: 0,
        sessions: 0,
      };
      dt.total += s.peak;
      dt.sessions += 1;
      dhikrTotals.set(s.dhikrId, dt);
    }

    // Add live round in progress
    if (counter.count > 0) {
      savedTotal += counter.count;
      savedRounds += Math.floor(counter.count / Math.max(1, counter.target));
      dailyTotals.set(todayKey, (dailyTotals.get(todayKey) || 0) + counter.count);
      const dt = dhikrTotals.get(activeDhikr.id) || {
        name: activeDhikr.name,
        arabic: activeDhikr.arabic,
        total: 0,
        sessions: 0,
      };
      dt.total += counter.count;
      dt.sessions += 1;
      dhikrTotals.set(activeDhikr.id, dt);
    }

    // Last 14 days activity series
    const days: { key: string; label: string; total: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const k = dayKey(d.getTime());
      days.push({
        key: k,
        label: d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2),
        total: dailyTotals.get(k) || 0,
      });
    }

    // Current streak of consecutive active days ending today (or yesterday)
    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    if ((dailyTotals.get(dayKey(cursor.getTime())) || 0) === 0) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while ((dailyTotals.get(dayKey(cursor.getTime())) || 0) > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return {
      today: dailyTotals.get(todayKey) || 0,
      allTime: savedTotal,
      rounds: savedRounds,
      streak,
      days,
      maxDay: Math.max(1, ...days.map((d) => d.total)),
      dhikrList: Array.from(dhikrTotals.values()).sort((a, b) => b.total - a.total),
    };
  }, [activeDhikr, counter.activeDhikrId, counter.count, counter.sessionStartedAt, counter.target, history]);

  const hasData = stats.allTime > 0;

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-5 py-8 lg:px-8 lg:py-10 space-y-6">
        <header>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
            Dhikr totals &amp; activity
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground">
            Calculated only from what you&apos;ve counted on this device, including the round in
            progress.
          </p>
        </header>

        {!hasData ? (
          <div className="mt-8 rounded-2xl border border-border bg-card p-12 text-center">
            <BarChart3 className="mx-auto h-9 w-9 text-muted-foreground/60" />
            <h2 className="mt-4 text-lg font-medium text-foreground">Nothing to show yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Once you start counting, your daily totals and trends will appear here.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Start counting
            </Link>
          </div>
        ) : (
          <>
            {/* KPI Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Today', value: stats.today, accent: true },
                { label: 'All time', value: stats.allTime },
                { label: 'Rounds done', value: stats.rounds },
                { label: 'Day streak', value: stats.streak },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-border bg-card p-5"
                >
                  <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {kpi.label}
                  </div>
                  <div
                    className={`mt-2 text-3xl font-semibold tabular-nums ${
                      kpi.accent ? 'text-primary' : 'text-foreground'
                    }`}
                  >
                    {kpi.value.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            {/* 14-day Activity Chart */}
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="text-base font-medium text-foreground mb-5">Last 14 days</h2>
              <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5 sm:gap-2 items-end h-44">
                {stats.days.map((d) => {
                  const pct = d.total > 0 ? Math.max(8, (d.total / stats.maxDay) * 100) : 2;
                  return (
                    <div key={d.key} className="flex flex-col items-center justify-end h-full gap-1.5" title={`${d.key}: ${d.total}`}>
                      <div className="flex-1 w-full flex items-end">
                        <div
                          className={`w-full rounded-t-md transition-all ${
                            d.total > 0 ? 'bg-primary' : 'bg-border/60'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground">{d.label}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Dhikr-wise Breakdown */}
            <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <h2 className="text-base font-medium text-foreground">Totals by dhikr</h2>
              <div className="space-y-3">
                {stats.dhikrList.map((item) => {
                  const pct = Math.max(4, (item.total / stats.allTime) * 100);
                  return (
                    <div key={item.name} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="font-medium text-foreground truncate">{item.name}</span>
                          <span className="font-arabic text-sm text-muted-foreground hidden sm:inline">
                            {item.arabic}
                          </span>
                        </div>
                        <span className="font-semibold tabular-nums text-primary shrink-0">
                          {item.total.toLocaleString()}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
