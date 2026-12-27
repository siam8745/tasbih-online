import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  Eye,
  EyeOff,
  Info,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Undo2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BUILTIN_DHIKR, INCREMENT_OPTIONS, TARGET_PRESETS } from '../data/dhikr';
import { CompanionDrawer } from '../components/CompanionDrawer';
import { Modal } from '../components/Modal';

const FAQS = [
  {
    q: 'What is a tasbih?',
    a: 'Tasbih means glorifying Allah — for instance by reciting SubhanAllah. The term also refers to prayer beads or a digital counter like this one that helps keep steady track of remembrance.',
  },
  {
    q: 'What is said after prayer?',
    a: 'Narrated forms of post-prayer remembrance include seeking forgiveness (Astaghfirullah three times) followed by the peace supplication, reciting Ayat al-Kursi and the protective surahs, and reciting SubhanAllah 33 times, Alhamdulillah 33 times, and Allahu Akbar 33 times — often completed with La ilaha illallah once to reach one hundred.',
  },
  {
    q: 'Does it work offline?',
    a: 'Yes. After your first visit, a service worker caches the app shell and assets so the counter, library, history, and previously opened surahs work without an internet connection.',
  },
  {
    q: 'Is my count saved?',
    a: 'With automatic saving turned on, your active count, history, custom dhikr, Quran bookmarks, and settings are persisted locally in IndexedDB inside this browser. Nothing is uploaded to any server. Export a backup in Settings before switching devices.',
  },
  {
    q: 'How do I correct a count?',
    a: 'Tap Decrease to subtract 1 or Undo to revert your previous counting step. Changing your target keeps your current count intact. Reset asks for confirmation and logs your session to History before returning to 0.',
  },
  {
    q: 'Is it free?',
    a: 'Yes. Completely free with no ads, no mandatory account, and no tracking.',
  },
];

function BeadsIcon({ className = 'h-5 w-5 text-primary' }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 - 90) * (Math.PI / 180);
        const cx = 12 + Math.cos(angle) * 8.5;
        const cy = 12 + Math.sin(angle) * 8.5;
        return <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 1.5 : 1} />;
      })}
    </svg>
  );
}

export function HomePage() {
  const {
    activeDhikr,
    counter,
    settings,
    strings,
    lapToast,
    tapCount,
    decreaseCount,
    undoCount,
    setTarget,
    setIncrement,
    resetCounter,
  } = useApp();

  const [focusMode, setFocusMode] = useState(false);
  const [companionOpen, setCompanionOpen] = useState(false);
  const [targetMenuOpen, setTargetMenuOpen] = useState(false);
  const [incMenuOpen, setIncMenuOpen] = useState(false);
  const [customTargetOpen, setCustomTargetOpen] = useState(false);
  const [customTargetInput, setCustomTargetInput] = useState(String(counter.target));
  const [customTargetError, setCustomTargetError] = useState('');
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [popKey, setPopKey] = useState(0);
  const [rippleKey, setRippleKey] = useState(0);

  const targetMenuRef = useRef<HTMLDivElement>(null);
  const incMenuRef = useRef<HTMLDivElement>(null);

  const anyModalOpen = companionOpen || customTargetOpen || resetDialogOpen;

  // Close popovers on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (targetMenuRef.current && !targetMenuRef.current.contains(e.target as Node)) {
        setTargetMenuOpen(false);
      }
      if (incMenuRef.current && !incMenuRef.current.contains(e.target as Node)) {
        setIncMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleCount = () => {
    tapCount();
    if (!settings.reducedMotion) {
      setPopKey((k) => k + 1);
      setRippleKey((k) => k + 1);
    }
  };

  // Space and Enter keyboard counting
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen) return;
      if (e.key !== ' ' && e.key !== 'Enter') return;
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName.toLowerCase();
        if (
          tag === 'button' ||
          tag === 'a' ||
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          tag === 'summary' ||
          target.isContentEditable ||
          target.closest('[role="dialog"]') ||
          target.closest('[data-no-tap="true"]')
        ) {
          return;
        }
      }
      e.preventDefault();
      handleCount();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Ring geometry & lap color cycling
  const safeTarget = Math.max(1, counter.target);
  const lapIndex = Math.floor(counter.count / safeTarget) % 7;
  const completedLaps = Math.floor(counter.count / safeTarget);
  const progressInLap =
    counter.count === 0
      ? 0
      : counter.count % safeTarget === 0
        ? 1
        : (counter.count % safeTarget) / safeTarget;

  const ringRadius = 86;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - progressInLap);

  const handleSanctuaryClick = (e: React.MouseEvent<HTMLElement>) => {
    const el = e.target as HTMLElement;
    if (
      el.closest('button') ||
      el.closest('a') ||
      el.closest('input') ||
      el.closest('select') ||
      el.closest('[data-no-tap="true"]')
    ) {
      return;
    }
    handleCount();
  };

  const openCustomTarget = () => {
    setCustomTargetInput(String(counter.target));
    setCustomTargetError('');
    setTargetMenuOpen(false);
    setCustomTargetOpen(true);
  };

  const submitCustomTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(customTargetInput.trim());
    if (!Number.isInteger(n) || n < 1 || n > 100000) {
      setCustomTargetError('Enter a whole number between 1 and 100,000.');
      return;
    }
    setTarget(n);
    setCustomTargetOpen(false);
  };

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Sanctuary Full-Viewport Counter */}
      <section
        id="tasbih-counter"
        aria-label={`${activeDhikr.name} counter`}
        data-lap={String(lapIndex)}
        onClick={handleSanctuaryClick}
        className="sanctuary relative flex h-dvh select-none touch-manipulation flex-col overflow-hidden cursor-pointer"
      >
        <div className="sanctuary-pattern pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

        {/* Top Control Bar */}
        <div
          className={`relative z-20 transition-opacity duration-300 ${
            focusMode ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
          aria-hidden={focusMode}
        >
          <nav
            data-no-tap="true"
            aria-label="Counter options"
            className="mx-auto flex w-full max-w-lg items-center justify-between px-3 pt-[max(1rem,env(safe-area-inset-top))]"
          >
            {/* Target Dropdown */}
            <div ref={targetMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={targetMenuOpen}
                aria-label={`Change target: ${counter.target}`}
                onClick={() => {
                  setTargetMenuOpen((v) => !v);
                  setIncMenuOpen(false);
                }}
                className="inline-flex h-12 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-foreground transition-colors hover:bg-accent/60 active:scale-95"
              >
                <BeadsIcon className="h-5 w-5 text-primary" />
                <span className="text-lg tabular-nums">{counter.target}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>
              {targetMenuOpen && (
                <div
                  role="menu"
                  className="absolute start-0 top-14 z-30 w-44 rounded-2xl border border-border bg-popover p-1.5 shadow-xl"
                >
                  {TARGET_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setTarget(preset);
                        setTargetMenuOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm tabular-nums transition-colors ${
                        counter.target === preset
                          ? 'bg-accent text-primary font-medium'
                          : 'text-popover-foreground hover:bg-accent/60'
                      }`}
                    >
                      <span>{preset}</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={openCustomTarget}
                    className="flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-sm text-primary hover:bg-accent/60"
                  >
                    Custom…
                  </button>
                </div>
              )}
            </div>

            <span className="h-8 w-px bg-border" aria-hidden="true" />

            {/* Increment Dropdown */}
            <div ref={incMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={incMenuOpen}
                aria-label={`Each tap adds: ${counter.increment}`}
                onClick={() => {
                  setIncMenuOpen((v) => !v);
                  setTargetMenuOpen(false);
                }}
                className="inline-flex h-12 min-w-12 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-foreground transition-colors hover:bg-accent/60 active:scale-95"
              >
                <span className="text-lg tabular-nums">+{counter.increment}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>
              {incMenuOpen && (
                <div
                  role="menu"
                  className="absolute start-1/2 -translate-x-1/2 top-14 z-30 w-40 rounded-2xl border border-border bg-popover p-1.5 shadow-xl"
                >
                  {INCREMENT_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIncrement(opt);
                        setIncMenuOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-sm tabular-nums transition-colors ${
                        counter.increment === opt
                          ? 'bg-accent text-primary font-medium'
                          : 'text-popover-foreground hover:bg-accent/60'
                      }`}
                    >
                      +{opt} per tap
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="h-8 w-px bg-border" aria-hidden="true" />

            {/* Custom target button */}
            <button
              type="button"
              aria-label="Set your own target"
              title="Set your own target"
              onClick={openCustomTarget}
              className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full text-primary transition-colors hover:bg-accent/60 active:scale-95"
            >
              <Pencil className="h-4 w-4" />
            </button>

            <span className="h-8 w-px bg-border" aria-hidden="true" />

            {/* Reset button */}
            <button
              type="button"
              aria-label="Reset count"
              title="Reset count"
              onClick={() => {
                if (counter.count === 0) return;
                setResetDialogOpen(true);
              }}
              className="inline-flex h-12 min-w-12 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground active:scale-95"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="text-sm tabular-nums">0</span>
            </button>

            <span className="h-8 w-px bg-border" aria-hidden="true" />

            {/* Companion drawer trigger */}
            <button
              type="button"
              aria-label="Open companion"
              title="Open companion"
              onClick={() => setCompanionOpen(true)}
              className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full text-primary transition-colors hover:bg-accent/60 active:scale-95"
            >
              <Info className="h-4 w-4" />
            </button>
          </nav>
        </div>

        {/* Exit focus floating button */}
        {focusMode && (
          <button
            type="button"
            data-no-tap="true"
            onClick={() => setFocusMode(false)}
            className="absolute top-[max(1rem,env(safe-area-inset-top))] end-4 z-30 inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card/85 px-4 py-2 text-xs font-medium text-foreground backdrop-blur hover:bg-accent"
          >
            <EyeOff className="h-3.5 w-3.5 text-primary" />
            {strings.counter.exitFocus}
          </button>
        )}

        {/* Center Sanctuary Stack */}
        <div
          className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 text-center"
          style={{
            transform: `scale(${settings.counterSize})`,
            transformOrigin: 'center center',
            transition: 'transform 180ms ease-out',
          }}
        >
          <h1 className="sr-only">Tasbih Online</h1>

          <div className="text-sm font-medium tracking-wide text-foreground/90">
            {activeDhikr.name}
          </div>

          <div
            className="font-arabic mt-1.5 text-3xl sm:text-4xl leading-snug text-foreground"
            lang="ar"
            dir="rtl"
          >
            {activeDhikr.arabic}
          </div>

          {settings.showTransliteration && activeDhikr.transliteration && (
            <div className="mt-1 text-xs sm:text-sm font-medium text-primary">
              {activeDhikr.transliteration}
            </div>
          )}

          {settings.showMeaning && activeDhikr.meaning && (
            <div className="mt-0.5 text-xs sm:text-sm text-muted-foreground max-w-md">
              {activeDhikr.meaning}
            </div>
          )}

          {/* Huge tabular count */}
          <div className="mt-4 sm:mt-5 flex flex-col items-center">
            <div
              key={popKey}
              aria-live="polite"
              className={`font-sans text-6xl sm:text-7xl font-medium tracking-tight tabular-nums text-foreground ${
                popKey > 0 && !settings.reducedMotion ? 'animate-count-pop' : ''
              }`}
            >
              {counter.count}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="tabular-nums">{strings.counter.ofTarget(counter.target)}</span>
              {completedLaps > 0 && (
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-primary-foreground"
                  style={{ backgroundColor: 'var(--lap-color)' }}
                >
                  {strings.counter.roundComplete(completedLaps)}
                </span>
              )}
            </div>
          </div>

          {/* Target completion live toast */}
          {lapToast !== null && (
            <div
              role="status"
              className="mt-2 rounded-full border border-primary/40 bg-accent/90 px-3 py-1 text-xs font-medium text-primary"
            >
              {strings.counter.roundComplete(lapToast)}
            </div>
          )}

          {/* Circular Tap Button with Lap Progress Ring */}
          <div className="relative mt-6 sm:mt-8 flex items-center justify-center">
            {rippleKey > 0 && !settings.reducedMotion && (
              <span
                key={rippleKey}
                className="pointer-events-none absolute h-44 w-44 rounded-full border-2 animate-tap-ripple"
                style={{ borderColor: 'var(--lap-color)' }}
                aria-hidden="true"
              />
            )}
            <svg
              width="192"
              height="192"
              viewBox="0 0 192 192"
              className="pointer-events-none absolute -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="96"
                cy="96"
                r={ringRadius}
                fill="none"
                stroke="var(--ring-track)"
                strokeWidth="3.5"
              />
              <circle
                cx="96"
                cy="96"
                r={ringRadius}
                fill="none"
                stroke="var(--lap-color)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{
                  transition: settings.reducedMotion
                    ? 'none'
                    : 'stroke-dashoffset 280ms cubic-bezier(0.22,1,0.36,1), stroke 350ms ease',
                }}
              />
            </svg>
            <button
              type="button"
              data-no-tap="true"
              onClick={handleCount}
              aria-label={`Tap to Count — ${counter.count} of ${counter.target}`}
              className="relative z-10 flex h-40 w-40 cursor-pointer items-center justify-center rounded-full border border-border/60 bg-card/40 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus
                className="h-14 w-14 stroke-[2.2]"
                style={{ color: 'var(--lap-color)' }}
              />
            </button>
          </div>

          <div className="mt-6 text-[11px] font-medium tracking-[0.26em] text-muted-foreground uppercase">
            {strings.counter.tapToCount}
          </div>
        </div>

        {/* Bottom Action Buttons */}
        <div
          data-no-tap="true"
          className={`relative z-20 mx-auto w-full max-w-lg px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-opacity duration-300 ${
            focusMode ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
          aria-hidden={focusMode}
        >
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={decreaseCount}
              disabled={counter.count === 0}
              title={strings.counter.decrease}
              className="flex flex-col items-center gap-2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card/60">
                <Minus className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium">{strings.counter.decrease}</span>
            </button>

            <button
              type="button"
              onClick={undoCount}
              disabled={counter.undoStack.length === 0}
              title={strings.counter.undo}
              className="flex flex-col items-center gap-2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card/60">
                <Undo2 className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium">{strings.counter.undo}</span>
            </button>

            <button
              type="button"
              onClick={() => setFocusMode(true)}
              title={strings.counter.focus}
              className="flex flex-col items-center gap-2 cursor-pointer text-primary transition-colors hover:text-foreground"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-primary/35 bg-accent/50">
                <Eye className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium">{strings.counter.focus}</span>
            </button>
          </div>

          <div className="mt-4 text-center">
            <Link
              to={`/dhikr/${activeDhikr.slug}`}
              className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {strings.counter.meaningRef}
            </Link>
          </div>
        </div>
      </section>

      {/* Below-the-fold Guide & FAQ */}
      <article className="mx-auto max-w-3xl px-5 py-16 space-y-12">
        <section className="space-y-4">
          <h2 className="text-2xl font-medium tracking-tight text-foreground">
            How to use this online tasbih counter
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
            Tasbih Online is a quiet, free digital tasbih (also known as tasbeeh or misbaha) for
            daily remembrance directly in your browser. There are no ads, no mandatory accounts, and
            every count stays privately on your own device.
          </p>
          <a
            href="#tasbih-counter"
            className="inline-flex items-center rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Return to the counter
          </a>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-medium text-foreground">Counting in three steps</h3>
          <ol className="list-decimal space-y-2 ps-5 text-sm leading-relaxed text-muted-foreground">
            <li>Pick a target such as 33, 99, or 100 from the top-left target button, or set a custom value.</li>
            <li>
              Tap the large plus button or any open space inside the counter screen. Space and Enter
              also count when focus is not inside a button, link, input, or dialog. Each tap adds
              your selected increment: 1, 5, or 10.
            </li>
            <li>
              When you reach your target, the progress ring cycles to the next lap color and keeps
              counting smoothly so you never lose your place.
            </li>
          </ol>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-medium text-foreground">Read the meaning of each dhikr</h3>
          <div className="flex flex-wrap gap-2">
            {BUILTIN_DHIKR.slice(0, 5).map((d) => (
              <Link
                key={d.id}
                to={`/dhikr/${d.slug}`}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm text-primary transition-colors hover:bg-accent"
              >
                {d.name}
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-medium text-foreground">Common questions</h3>
          <div className="space-y-2.5">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-border bg-card px-5 py-4"
              >
                <summary className="cursor-pointer list-none text-sm font-medium text-foreground flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </article>

      {/* Companion Sheet */}
      <CompanionDrawer open={companionOpen} onClose={() => setCompanionOpen(false)} />

      {/* Custom Target Modal */}
      <Modal
        open={customTargetOpen}
        onClose={() => setCustomTargetOpen(false)}
        title={strings.counter.customTargetTitle}
        subtitle={strings.counter.customTargetSub}
      >
        <form onSubmit={submitCustomTarget} className="space-y-4">
          <div>
            <label htmlFor="custom-target-input" className="block text-sm font-medium text-foreground mb-1.5">
              {strings.counter.targetLabel}
            </label>
            <input
              id="custom-target-input"
              type="number"
              min={1}
              max={100000}
              inputMode="numeric"
              autoFocus
              value={customTargetInput}
              onChange={(e) => {
                setCustomTargetInput(e.target.value);
                setCustomTargetError('');
              }}
              className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-base tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {customTargetError && (
              <p className="mt-1.5 text-xs text-destructive">{customTargetError}</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCustomTargetOpen(false)}
              className="cursor-pointer rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
            >
              {strings.counter.cancel}
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              {strings.counter.setTarget}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reset Confirmation Modal */}
      <Modal
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        title={strings.counter.resetTitle}
        subtitle={strings.counter.resetBody(counter.count)}
      >
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setResetDialogOpen(false)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent"
          >
            <X className="h-4 w-4" />
            {strings.counter.keepIt}
          </button>
          <button
            type="button"
            onClick={() => {
              resetCounter(true);
              setResetDialogOpen(false);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-destructive px-4 py-2.5 text-sm font-medium text-destructive-foreground hover:opacity-90"
          >
            <RotateCcw className="h-4 w-4" />
            {strings.counter.resetToZero}
          </button>
        </div>
      </Modal>
    </div>
  );
}
