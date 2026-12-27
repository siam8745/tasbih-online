import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../data/i18n';
import { calculateQiblaBearing, compassDirectionLabel } from '../lib/qibla';
import type { LanguageCode } from '../types';
import { Modal } from './Modal';
import { QiblaDial } from './QiblaDial';
import { Switch } from './Switch';

type TabId = 'meaning' | 'qibla' | 'library' | 'history' | 'totals' | 'settings';

const TABS: { id: TabId; label: string }[] = [
  { id: 'meaning', label: 'Meaning' },
  { id: 'qibla', label: 'Qibla' },
  { id: 'library', label: 'Library' },
  { id: 'history', label: 'History' },
  { id: 'totals', label: 'Totals' },
  { id: 'settings', label: 'Settings' },
];

export function CompanionDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<TabId>('meaning');
  const {
    activeDhikr,
    allDhikr,
    counter,
    history,
    qiblaLocation,
    settings,
    selectDhikr,
    updateSettings,
  } = useApp();

  const bearing = useMemo(
    () =>
      qiblaLocation
        ? calculateQiblaBearing(qiblaLocation.latitude, qiblaLocation.longitude)
        : null,
    [qiblaLocation]
  );

  const stats = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const peaks = new Map<string, { peak: number; rounds: number; endedAt: number; dhikrId: string; startedAt: number }>();
    for (const s of history) {
      const k = `${s.dhikrId}:${s.startedAt}`;
      const ex = peaks.get(k);
      if (!ex) peaks.set(k, { peak: s.count, rounds: s.completedRounds, endedAt: s.endedAt, dhikrId: s.dhikrId, startedAt: s.startedAt });
      else {
        ex.peak = Math.max(ex.peak, s.count);
        ex.rounds = Math.max(ex.rounds, s.completedRounds);
        ex.endedAt = Math.max(ex.endedAt, s.endedAt);
      }
    }
    let todaySaved = 0;
    let allSaved = 0;
    let roundsSaved = 0;
    for (const p of peaks.values()) {
      if (p.dhikrId === counter.activeDhikrId && p.startedAt === counter.sessionStartedAt && counter.count > 0) continue;
      allSaved += p.peak;
      roundsSaved += p.rounds;
      if (p.endedAt >= startOfToday.getTime()) todaySaved += p.peak;
    }
    return {
      today: todaySaved + counter.count,
      allTime: allSaved + counter.count,
      rounds: roundsSaved + Math.floor(counter.count / Math.max(1, counter.target)),
    };
  }, [counter.activeDhikrId, counter.count, counter.sessionStartedAt, counter.target, history]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Companion"
      subtitle="Current dhikr and your saved progress"
      variant="sheet"
      maxWidthClass="max-w-xl"
    >
      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Companion sections"
        className="flex items-center gap-1 overflow-x-auto rounded-full border border-border bg-background/60 p-1"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 flex-1 rounded-full px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-accent text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="mt-5 min-h-[260px]">
        {tab === 'meaning' && (
          <div>
            <div className="text-center py-4">
              <div className="font-arabic text-4xl leading-relaxed text-foreground">
                {activeDhikr.arabic}
              </div>
              <div className="mt-2 font-display italic text-lg text-primary">
                {activeDhikr.transliteration}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                “{activeDhikr.meaning}”
              </div>
            </div>
            <div className="my-4 border-t border-border" />
            <div className="flex items-center justify-between">
              <Link
                to={`/dhikr/${activeDhikr.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                Full explanation
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-5 rounded-2xl border border-border bg-background/50 p-5">
              <div className="font-medium text-foreground">Read the Quran</div>
              <p className="mt-1 text-sm text-muted-foreground">
                Unchanged Arabic text with verse-by-verse translations in nine languages.
              </p>
              <Link
                to="/quran"
                onClick={onClose}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                Browse all 114 surahs
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {tab === 'qibla' && (
          <div className="text-center">
            <QiblaDial bearing={bearing} size={180} />
            {bearing !== null ? (
              <p className="mt-3 text-sm text-foreground">
                <span className="font-semibold tabular-nums text-primary">
                  {bearing.toFixed(1)}° {compassDirectionLabel(bearing)}
                </span>{' '}
                from true north
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Set your location to see the direction of the Kaaba.
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              Your location stays strictly on this device.
            </p>
            <Link
              to="/qibla"
              onClick={onClose}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-accent/60 px-4 py-2.5 text-sm font-medium text-primary hover:bg-accent"
            >
              Open Qibla compass
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {tab === 'library' && (
          <div>
            <div className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Choose a dhikr
            </div>
            <div className="space-y-1.5 max-h-[300px] overflow-y-auto pe-1">
              {allDhikr.map((item) => {
                const isActive = item.id === counter.activeDhikrId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      selectDhikr(item.id, true);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start transition-colors cursor-pointer ${
                      isActive
                        ? 'border-primary/50 bg-accent/70'
                        : 'border-border bg-background/40 hover:bg-accent/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">
                        {item.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Suggested {item.suggestedTarget}
                      </div>
                    </div>
                    <div className="font-arabic shrink-0 text-lg text-foreground/90 max-w-[140px] truncate">
                      {item.arabic}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border text-sm">
              <Link
                to={`/dhikr/${activeDhikr.slug}`}
                onClick={onClose}
                className="text-muted-foreground hover:text-primary"
              >
                Dhikr meanings &amp; context
              </Link>
              <Link
                to="/library"
                onClick={onClose}
                className="font-medium text-primary hover:underline"
              >
                Custom dhikr &amp; full library
              </Link>
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div>
            {history.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No sessions yet. When you reset, switch dhikr, or finish a round, it&apos;s saved here.
              </div>
            ) : (
              <div className="space-y-2 max-h-[280px] overflow-y-auto pe-1">
                {history.slice(0, 8).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">
                        {s.dhikrName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(s.endedAt).toLocaleString()} · {s.reason}
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <div className="text-base font-semibold tabular-nums text-primary">
                        {s.count}
                      </div>
                      <div className="text-[11px] text-muted-foreground">of {s.target}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 pt-3 border-t border-border text-end">
              <Link
                to="/history"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                Open full history
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {tab === 'totals' && (
          <div>
            <div className="grid grid-cols-3 gap-3 py-3">
              <div className="rounded-2xl border border-border bg-background/50 p-4 text-center">
                <div className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                  Today
                </div>
                <div className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                  {stats.today}
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-background/50 p-4 text-center">
                <div className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                  All time
                </div>
                <div className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                  {stats.allTime}
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-background/50 p-4 text-center">
                <div className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                  Rounds done
                </div>
                <div className="mt-1 text-2xl font-semibold tabular-nums text-primary">
                  {stats.rounds}
                </div>
              </div>
            </div>
            <div className="mt-4 text-center">
              <Link
                to="/stats"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                See all statistics
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="divide-y divide-border/70">
            <Switch
              id="comp-vib"
              label="Vibrate on each count"
              checked={settings.vibration}
              onChange={(v) => updateSettings({ vibration: v })}
            />
            <Switch
              id="comp-chime"
              label="Completion chime"
              checked={settings.completionChime}
              onChange={(v) => updateSettings({ completionChime: v })}
            />
            <Switch
              id="comp-wake"
              label="Keep screen awake"
              checked={settings.keepScreenAwake}
              onChange={(v) => updateSettings({ keepScreenAwake: v })}
            />
            <Switch
              id="comp-translit"
              label="Show pronunciation"
              checked={settings.showTransliteration}
              onChange={(v) => updateSettings({ showTransliteration: v })}
            />
            <Switch
              id="comp-meaning"
              label="Show meaning"
              checked={settings.showMeaning}
              onChange={(v) => updateSettings({ showMeaning: v })}
            />
            <Switch
              id="comp-motion"
              label="Reduce motion"
              checked={settings.reducedMotion}
              onChange={(v) => updateSettings({ reducedMotion: v })}
            />
            <Switch
              id="comp-hc"
              label="Higher contrast"
              checked={settings.highContrast}
              onChange={(v) => updateSettings({ highContrast: v })}
            />
            <div className="flex items-center justify-between gap-4 py-3">
              <label htmlFor="comp-lang" className="text-sm font-medium text-foreground">
                Language
              </label>
              <select
                id="comp-lang"
                value={settings.language}
                onChange={(e) => updateSettings({ language: e.target.value as LanguageCode })}
                className="rounded-xl border border-border bg-background px-3 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </select>
            </div>
            <div className="pt-3 text-end">
              <Link
                to="/settings"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                Backup, theme &amp; all settings
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
