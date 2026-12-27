import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BUILTIN_DHIKR } from '../data/dhikr';
import { getStrings, LANGUAGES, type UIStrings } from '../data/i18n';
import { db } from '../lib/db';
import { playCompletionChime, triggerHaptic } from '../lib/feedback';
import type {
  BackupPayload,
  CounterSession,
  CounterState,
  DhikrItem,
  QiblaLocation,
  QuranBookmark,
  ReaderSettings,
  ReadingProgress,
  SettingsState,
} from '../types';

const DEFAULT_SETTINGS: SettingsState = {
  theme: 'dark',
  language: 'en',
  defaultIncrement: 1,
  defaultTarget: 33,
  autoSave: true,
  showTransliteration: true,
  showMeaning: true,
  vibration: true,
  completionChime: false,
  keepScreenAwake: false,
  counterSize: 1,
  reducedMotion: false,
  highContrast: false,
};

const DEFAULT_COUNTER: CounterState = {
  activeDhikrId: 'subhanallah',
  count: 0,
  target: 33,
  increment: 1,
  undoStack: [],
  sessionStartedAt: Date.now(),
  lastCompletedLap: 0,
};

const DEFAULT_READER_SETTINGS: ReaderSettings = {
  edition: 'en.sahih',
  mode: 'both',
  arabicSize: 3,
  translationSize: 3,
  spacing: 'comfortable',
  theme: 'system',
  showFootnotes: true,
};

interface AppContextValue {
  hydrated: boolean;
  counter: CounterState;
  settings: SettingsState;
  readerSettings: ReaderSettings;
  customDhikr: DhikrItem[];
  allDhikr: DhikrItem[];
  activeDhikr: DhikrItem;
  history: CounterSession[];
  bookmarks: QuranBookmark[];
  readingProgress: ReadingProgress | null;
  qiblaLocation: QiblaLocation | null;
  strings: UIStrings;
  lapToast: number | null;
  tapCount: () => void;
  decreaseCount: () => void;
  undoCount: () => void;
  setTarget: (target: number) => void;
  setIncrement: (inc: 1 | 5 | 10) => void;
  resetCounter: (saveToHistory?: boolean) => void;
  selectDhikr: (dhikrId: string, useSuggestedTarget?: boolean) => void;
  updateSettings: (patch: Partial<SettingsState>) => void;
  updateReaderSettings: (patch: Partial<ReaderSettings>) => void;
  setReadingProgress: (progress: ReadingProgress | null) => void;
  setQiblaLocation: (loc: QiblaLocation | null) => void;
  addCustomDhikr: (item: Omit<DhikrItem, 'id' | 'slug' | 'isCustom' | 'createdAt'>) => DhikrItem;
  updateCustomDhikr: (id: string, patch: Partial<Omit<DhikrItem, 'id' | 'isCustom'>>) => void;
  deleteCustomDhikr: (id: string) => void;
  deleteHistorySession: (id: string) => void;
  clearHistory: () => void;
  toggleBookmark: (b: Omit<QuranBookmark, 'createdAt'>) => boolean;
  removeBookmark: (id: string) => void;
  buildBackupPayload: () => BackupPayload;
  restoreBackup: (payload: BackupPayload) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `custom-${Date.now()}`
  );
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [counter, setCounter] = useState<CounterState>(DEFAULT_COUNTER);
  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(DEFAULT_READER_SETTINGS);
  const [customDhikr, setCustomDhikr] = useState<DhikrItem[]>([]);
  const [history, setHistory] = useState<CounterSession[]>([]);
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);
  const [readingProgress, setReadingProgressState] = useState<ReadingProgress | null>(null);
  const [qiblaLocation, setQiblaLocationState] = useState<QiblaLocation | null>(null);
  const [lapToast, setLapToast] = useState<number | null>(null);

  const counterRef = useRef<CounterState>(DEFAULT_COUNTER);
  counterRef.current = counter;

  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const lapToastTimer = useRef<number | null>(null);

  const persistCounterNow = useCallback((next: CounterState, saveToDb = true) => {
    counterRef.current = next;
    try {
      localStorage.setItem('tasbih_counter_sync', JSON.stringify(next));
    } catch {}
    if (saveToDb) {
      db.setCounter(next);
    }
  }, []);

  // Hydrate all persisted data from IndexedDB on boot
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [c, s, rs, cd, h, bm, rp, ql] = await Promise.all([
          db.getCounter(),
          db.getSettings(),
          db.getReaderSettings(),
          db.getCustomDhikr(),
          db.getHistory(),
          db.getBookmarks(),
          db.getReadingProgress(),
          db.getQiblaLocation(),
        ]);
        if (!active) return;
        const mergedSettings = { ...DEFAULT_SETTINGS, ...(s || {}) };
        setSettings(mergedSettings);
        let syncCounter: CounterState | null = null;
        try {
          const rawSync = localStorage.getItem('tasbih_counter_sync');
          if (rawSync) syncCounter = JSON.parse(rawSync) as CounterState;
        } catch {}
        const chosenCounter =
          syncCounter && (!c || (syncCounter.sessionStartedAt || 0) >= (c.sessionStartedAt || 0))
            ? syncCounter
            : c;
        if (chosenCounter) {
          const hydratedCounter: CounterState = {
            ...DEFAULT_COUNTER,
            ...chosenCounter,
            undoStack: Array.isArray(chosenCounter.undoStack)
              ? chosenCounter.undoStack.slice(-50)
              : [],
          };
          counterRef.current = hydratedCounter;
          setCounter(hydratedCounter);
        } else {
          const initCounter: CounterState = {
            ...DEFAULT_COUNTER,
            target: mergedSettings.defaultTarget,
            increment: mergedSettings.defaultIncrement,
          };
          counterRef.current = initCounter;
          setCounter(initCounter);
        }
        if (rs) setReaderSettings({ ...DEFAULT_READER_SETTINGS, ...rs });
        if (cd) setCustomDhikr(cd.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
        if (h) setHistory(h.sort((a, b) => b.endedAt - a.endedAt));
        if (bm) setBookmarks(bm.sort((a, b) => b.createdAt - a.createdAt));
        if (rp) setReadingProgressState(rp);
        if (ql) setQiblaLocationState(ql);
      } finally {
        if (active) setHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Apply theme, contrast, reduced motion, language & dir to <html>
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
      const effective =
        settings.theme === 'system' ? (prefersDark ? 'dark' : 'light') : settings.theme;
      root.classList.remove('dark', 'light');
      root.classList.add(effective);
      root.classList.toggle('hc', settings.highContrast);
      root.classList.toggle('reduce-motion', settings.reducedMotion);
      const langMeta = LANGUAGES.find((l) => l.code === settings.language) || LANGUAGES[0];
      root.setAttribute('lang', langMeta.code);
      root.setAttribute('dir', langMeta.dir);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', effective === 'dark' ? '#06140f' : '#f5f6f1');
    };
    apply();

    try {
      localStorage.setItem(
        'tasbih_settings_boot',
        JSON.stringify({
          theme: settings.theme,
          highContrast: settings.highContrast,
          reducedMotion: settings.reducedMotion,
          language: settings.language,
        })
      );
    } catch {}

    if (settings.theme === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener?.('change', apply);
      return () => mq.removeEventListener?.('change', apply);
    }
  }, [settings.theme, settings.highContrast, settings.reducedMotion, settings.language]);

  // Screen Wake Lock management
  useEffect(() => {
    let cancelled = false;
    const acquire = async () => {
      if (!settings.keepScreenAwake) {
        if (wakeLockRef.current) {
          await wakeLockRef.current.release().catch(() => {});
          wakeLockRef.current = null;
        }
        return;
      }
      if ('wakeLock' in navigator && document.visibilityState === 'visible') {
        try {
          const sentinel = await navigator.wakeLock.request('screen');
          if (!cancelled) {
            wakeLockRef.current = sentinel;
            sentinel.addEventListener('release', () => {
              if (wakeLockRef.current === sentinel) wakeLockRef.current = null;
            });
          } else {
            await sentinel.release().catch(() => {});
          }
        } catch {}
      }
    };
    acquire();
    const onVis = () => {
      if (document.visibilityState === 'visible' && settings.keepScreenAwake) acquire();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [settings.keepScreenAwake]);

  // Persist counter when hydrated and autoSave enabled
  useEffect(() => {
    if (!hydrated) return;
    if (settings.autoSave) {
      db.setCounter(counter);
    }
  }, [counter, hydrated, settings.autoSave]);

  useEffect(() => {
    if (!hydrated) return;
    db.setSettings(settings);
  }, [settings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    db.setReaderSettings(readerSettings);
  }, [readerSettings, hydrated]);

  const allDhikr = useMemo(() => [...BUILTIN_DHIKR, ...customDhikr], [customDhikr]);
  const activeDhikr = useMemo(
    () => allDhikr.find((d) => d.id === counter.activeDhikrId) || BUILTIN_DHIKR[0],
    [allDhikr, counter.activeDhikrId]
  );

  const recordSession = useCallback(
    (
      countVal: number,
      targetVal: number,
      dhikr: DhikrItem,
      startedAt: number,
      reason: CounterSession['reason']
    ) => {
      if (countVal <= 0) return;
      const session: CounterSession = {
        id: makeId('sess'),
        dhikrId: dhikr.id,
        dhikrName: dhikr.name,
        arabic: dhikr.arabic,
        count: countVal,
        target: targetVal,
        reason,
        startedAt,
        endedAt: Date.now(),
        completedRounds: Math.floor(countVal / Math.max(1, targetVal)),
      };
      setHistory((prev) => [session, ...prev]);
      db.saveSession(session);
    },
    []
  );

  const showLapCompleted = useCallback((lap: number) => {
    setLapToast(lap);
    if (lapToastTimer.current) window.clearTimeout(lapToastTimer.current);
    lapToastTimer.current = window.setTimeout(() => setLapToast(null), 2200);
  }, []);

  const tapCount = useCallback(() => {
    const prev = counterRef.current;
    const nextCount = prev.count + prev.increment;
    const prevLap = Math.floor(prev.count / Math.max(1, prev.target));
    const nextLap = Math.floor(nextCount / Math.max(1, prev.target));
    const crossedLap = nextLap > prevLap;

    const next: CounterState = {
      ...prev,
      count: nextCount,
      undoStack: [...prev.undoStack.slice(-49), prev.count],
      lastCompletedLap: crossedLap ? nextLap : prev.lastCompletedLap,
    };
    persistCounterNow(next, settings.autoSave || crossedLap);
    setCounter(next);

    triggerHaptic(settings.vibration, crossedLap);
    if (crossedLap) {
      playCompletionChime(settings.completionChime);
      showLapCompleted(nextLap);
      const dhikr = allDhikr.find((d) => d.id === prev.activeDhikrId) || BUILTIN_DHIKR[0];
      recordSession(nextCount, prev.target, dhikr, prev.sessionStartedAt, 'completed');
    }
  }, [allDhikr, persistCounterNow, recordSession, settings.autoSave, settings.completionChime, settings.vibration, showLapCompleted]);

  const decreaseCount = useCallback(() => {
    const prev = counterRef.current;
    if (prev.count <= 0) return;
    const next: CounterState = {
      ...prev,
      count: Math.max(0, prev.count - 1),
      undoStack: [...prev.undoStack.slice(-49), prev.count],
    };
    persistCounterNow(next, settings.autoSave);
    setCounter(next);
    triggerHaptic(settings.vibration, false);
  }, [persistCounterNow, settings.autoSave, settings.vibration]);

  const undoCount = useCallback(() => {
    const prev = counterRef.current;
    if (prev.undoStack.length === 0) return;
    const restored = prev.undoStack[prev.undoStack.length - 1];
    const next: CounterState = {
      ...prev,
      count: restored,
      undoStack: prev.undoStack.slice(0, -1),
    };
    persistCounterNow(next, settings.autoSave);
    setCounter(next);
    triggerHaptic(settings.vibration, false);
  }, [persistCounterNow, settings.autoSave, settings.vibration]);

  const setTarget = useCallback((target: number) => {
    const clean = Math.max(1, Math.min(100000, Math.floor(target)));
    const next = { ...counterRef.current, target: clean };
    persistCounterNow(next, settings.autoSave);
    setCounter(next);
  }, [persistCounterNow, settings.autoSave]);

  const setIncrement = useCallback((increment: 1 | 5 | 10) => {
    const next = { ...counterRef.current, increment };
    persistCounterNow(next, settings.autoSave);
    setCounter(next);
  }, [persistCounterNow, settings.autoSave]);

  const resetCounter = useCallback(
    (saveToHistory = true) => {
      const prev = counterRef.current;
      if (saveToHistory && prev.count > 0) {
        const dhikr = allDhikr.find((d) => d.id === prev.activeDhikrId) || BUILTIN_DHIKR[0];
        recordSession(prev.count, prev.target, dhikr, prev.sessionStartedAt, 'reset');
      }
      const next: CounterState = {
        ...prev,
        count: 0,
        undoStack: [],
        sessionStartedAt: Date.now(),
        lastCompletedLap: 0,
      };
      persistCounterNow(next, true);
      setCounter(next);
    },
    [allDhikr, persistCounterNow, recordSession]
  );

  const selectDhikr = useCallback(
    (dhikrId: string, useSuggestedTarget = true) => {
      const targetDhikr = allDhikr.find((d) => d.id === dhikrId);
      if (!targetDhikr) return;
      const prev = counterRef.current;
      if (prev.activeDhikrId === dhikrId) return;
      if (prev.count > 0) {
        const prevDhikr = allDhikr.find((d) => d.id === prev.activeDhikrId) || BUILTIN_DHIKR[0];
        recordSession(prev.count, prev.target, prevDhikr, prev.sessionStartedAt, 'switch');
      }
      const next: CounterState = {
        activeDhikrId: dhikrId,
        count: 0,
        target: useSuggestedTarget ? targetDhikr.suggestedTarget : settings.defaultTarget,
        increment: prev.increment,
        undoStack: [],
        sessionStartedAt: Date.now(),
        lastCompletedLap: 0,
      };
      persistCounterNow(next, true);
      setCounter(next);
    },
    [allDhikr, persistCounterNow, recordSession, settings.defaultTarget]
  );

  const updateSettings = useCallback(
    (patch: Partial<SettingsState>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      if (patch.defaultIncrement !== undefined) {
        const nextC = { ...counterRef.current, increment: patch.defaultIncrement };
        persistCounterNow(nextC, true);
        setCounter(nextC);
      }
    },
    [persistCounterNow]
  );

  const updateReaderSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setReaderSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const setReadingProgress = useCallback((progress: ReadingProgress | null) => {
    setReadingProgressState(progress);
    db.setReadingProgress(progress);
  }, []);

  const setQiblaLocation = useCallback((loc: QiblaLocation | null) => {
    setQiblaLocationState(loc);
    db.setQiblaLocation(loc);
  }, []);

  const addCustomDhikr = useCallback(
    (item: Omit<DhikrItem, 'id' | 'slug' | 'isCustom' | 'createdAt'>) => {
      const created: DhikrItem = {
        ...item,
        id: makeId('custom'),
        slug: slugify(item.name),
        isCustom: true,
        createdAt: Date.now(),
      };
      setCustomDhikr((prev) => [created, ...prev]);
      db.saveCustomDhikr(created);
      return created;
    },
    []
  );

  const updateCustomDhikr = useCallback(
    (id: string, patch: Partial<Omit<DhikrItem, 'id' | 'isCustom'>>) => {
      setCustomDhikr((prev) =>
        prev.map((d) => {
          if (d.id !== id) return d;
          const updated = { ...d, ...patch };
          db.saveCustomDhikr(updated);
          return updated;
        })
      );
    },
    []
  );

  const deleteCustomDhikr = useCallback(
    (id: string) => {
      setCustomDhikr((prev) => prev.filter((d) => d.id !== id));
      db.deleteCustomDhikr(id);
      if (counterRef.current.activeDhikrId === id) {
        const nextC = { ...counterRef.current, activeDhikrId: BUILTIN_DHIKR[0].id };
        persistCounterNow(nextC, true);
        setCounter(nextC);
      }
    },
    [persistCounterNow]
  );

  const deleteHistorySession = useCallback((id: string) => {
    setHistory((prev) => prev.filter((s) => s.id !== id));
    db.deleteSession(id);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    db.replaceHistory([]);
  }, []);

  const toggleBookmark = useCallback(
    (b: Omit<QuranBookmark, 'createdAt'>): boolean => {
      let added = false;
      setBookmarks((prev) => {
        const exists = prev.some((x) => x.id === b.id);
        if (exists) {
          db.deleteBookmark(b.id);
          added = false;
          return prev.filter((x) => x.id !== b.id);
        }
        const created: QuranBookmark = { ...b, createdAt: Date.now() };
        db.saveBookmark(created);
        added = true;
        return [created, ...prev];
      });
      return added;
    },
    []
  );

  const removeBookmark = useCallback((id: string) => {
    setBookmarks((prev) => prev.filter((x) => x.id !== id));
    db.deleteBookmark(id);
  }, []);

  const buildBackupPayload = useCallback((): BackupPayload => {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      app: 'tasbih-online',
      counter,
      settings,
      customDhikr,
      history,
      bookmarks,
      readingProgress,
      readerSettings,
      qiblaLocation,
    };
  }, [bookmarks, counter, customDhikr, history, qiblaLocation, readerSettings, readingProgress, settings]);

  const restoreBackup = useCallback(async (payload: BackupPayload) => {
    const mergedSettings = { ...DEFAULT_SETTINGS, ...payload.settings };
    const mergedReader = { ...DEFAULT_READER_SETTINGS, ...(payload.readerSettings || {}) };
    const nextCounter: CounterState = {
      ...DEFAULT_COUNTER,
      ...payload.counter,
      undoStack: Array.isArray(payload.counter.undoStack) ? payload.counter.undoStack : [],
    };
    persistCounterNow(nextCounter, true);
    setCounter(nextCounter);
    setSettings(mergedSettings);
    setReaderSettings(mergedReader);
    setCustomDhikr(payload.customDhikr);
    setHistory([...payload.history].sort((a, b) => b.endedAt - a.endedAt));
    setBookmarks([...payload.bookmarks].sort((a, b) => b.createdAt - a.createdAt));
    setReadingProgressState(payload.readingProgress || null);
    setQiblaLocationState(payload.qiblaLocation || null);

    await Promise.all([
      db.setCounter(nextCounter),
      db.setSettings(mergedSettings),
      db.setReaderSettings(mergedReader),
      db.replaceCustomDhikr(payload.customDhikr),
      db.replaceHistory(payload.history),
      db.replaceBookmarks(payload.bookmarks),
      db.setReadingProgress(payload.readingProgress || null),
      db.setQiblaLocation(payload.qiblaLocation || null),
    ]);
  }, [persistCounterNow]);

  const strings = useMemo(() => getStrings(settings.language), [settings.language]);

  const value: AppContextValue = {
    hydrated,
    counter,
    settings,
    readerSettings,
    customDhikr,
    allDhikr,
    activeDhikr,
    history,
    bookmarks,
    readingProgress,
    qiblaLocation,
    strings,
    lapToast,
    tapCount,
    decreaseCount,
    undoCount,
    setTarget,
    setIncrement,
    resetCounter,
    selectDhikr,
    updateSettings,
    updateReaderSettings,
    setReadingProgress,
    setQiblaLocation,
    addCustomDhikr,
    updateCustomDhikr,
    deleteCustomDhikr,
    deleteHistorySession,
    clearHistory,
    toggleBookmark,
    removeBookmark,
    buildBackupPayload,
    restoreBackup,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
