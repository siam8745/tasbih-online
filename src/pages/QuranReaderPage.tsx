import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { getEditionById, QURAN_EDITIONS } from '../data/quran-editions';
import {
  fetchSurahWithTranslation,
  findSurahByNumber,
  findSurahBySlug,
} from '../lib/quran-api';
import type { QuranSurahData, ReaderMode, ReaderSpacing, ReaderTheme } from '../types';

const ARABIC_SIZES = ['1.45rem', '1.7rem', '2rem', '2.35rem', '2.75rem'];
const TRANS_SIZES = ['0.9rem', '0.975rem', '1.05rem', '1.15rem', '1.3rem'];
const SPACING_GAP: Record<ReaderSpacing, string> = {
  compact: 'py-4 space-y-2.5',
  comfortable: 'py-6 space-y-4',
  spacious: 'py-8 space-y-6',
};

export function QuranReaderPage() {
  const { slug = 'al-faatiha', verse } = useParams();
  const {
    readerSettings,
    bookmarks,
    updateReaderSettings,
    toggleBookmark,
    setReadingProgress,
  } = useApp();

  const surahMeta = useMemo(() => findSurahBySlug(slug), [slug]);
  const [data, setData] = useState<QuranSurahData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const edition = getEditionById(readerSettings.edition);
  const targetAyahNum = verse ? Number(verse) : null;

  useEffect(() => {
    if (!surahMeta) {
      setError('Surah not found.');
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError('');
    fetchSurahWithTranslation(surahMeta.number, readerSettings.edition)
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setReadingProgress({
          surahNumber: surahMeta.number,
          surahSlug: surahMeta.slug,
          surahName: surahMeta.englishName,
          ayahNumber: targetAyahNum && targetAyahNum >= 1 ? targetAyahNum : 1,
          updatedAt: Date.now(),
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load this surah right now. Connect once to cache it for offline reading.'
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [surahMeta, readerSettings.edition, targetAyahNum, setReadingProgress]);

  // Scroll to target ayah when loaded
  useEffect(() => {
    if (!data || !targetAyahNum) return;
    const el = document.getElementById(`ayah-${targetAyahNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'auto', block: 'center' });
    }
  }, [data, targetAyahNum]);

  const prevSurah = surahMeta && surahMeta.number > 1 ? findSurahByNumber(surahMeta.number - 1) : null;
  const nextSurah = surahMeta && surahMeta.number < 114 ? findSurahByNumber(surahMeta.number + 1) : null;

  const readerThemeAttr = readerSettings.theme === 'system' ? undefined : readerSettings.theme;

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {}
  };

  const handleShare = async (surahName: string, ayahNum: number, url: string, text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${surahName} ${ayahNum}`, text, url });
        return;
      } catch {}
    }
    handleCopy(`${surahName} ${ayahNum}\n${text}\n${url}`, `share-${ayahNum}`);
  };

  const showBismillah = surahMeta && surahMeta.number !== 1 && surahMeta.number !== 9;

  return (
    <AppShell privacyNote="Private by design. Reading choices and bookmarks stay on this device.">
      <div
        className="quran-reader min-h-dvh transition-colors"
        data-reader-theme={readerThemeAttr}
      >
        {/* Reading progress strip */}
        {surahMeta && (
          <div className="quran-reading-progress sticky top-0 z-20 h-1 w-full bg-border/60">
            <span style={{ width: `${(surahMeta.number / 114) * 100}%` }} />
          </div>
        )}

        <div className="mx-auto max-w-3xl px-5 py-8 lg:py-10">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground mb-5 flex items-center gap-1.5 flex-wrap">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <Link to="/quran" className="hover:text-foreground">Quran</Link>
            <span>/</span>
            <span className="text-foreground">{surahMeta?.englishName || slug}</span>
          </nav>

          {/* Header */}
          {surahMeta && (
            <header className="text-center pb-6 border-b border-border">
              <div className="text-xs font-medium tracking-wider text-muted-foreground tabular-nums">
                {surahMeta.number} / 114
              </div>
              <h1 className="font-display mt-2 text-3xl sm:text-4xl font-medium text-foreground">
                Surah {surahMeta.englishName}
              </h1>
              <div className="font-arabic mt-2 text-3xl text-primary" dir="rtl" lang="ar">
                {surahMeta.name}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {surahMeta.englishNameTranslation} · {surahMeta.numberOfAyahs} Ayah · {surahMeta.revelationType}
              </p>

              {/* Mode tabs & Settings toggle */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <div className="quran-segmented inline-flex rounded-xl border border-border bg-card p-1">
                  {(
                    [
                      { id: 'both', label: 'Verse by verse' },
                      { id: 'arabic', label: 'Arabic only' },
                      { id: 'translation', label: 'Translation only' },
                    ] as { id: ReaderMode; label: string }[]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={readerSettings.mode === m.id}
                      onClick={() => updateReaderSettings({ mode: m.id })}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium border border-transparent transition-colors ${
                        readerSettings.mode === m.id
                          ? 'bg-accent text-foreground border-primary/40'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setSettingsOpen((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground hover:bg-accent"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
                  Reading settings
                </button>
              </div>
            </header>
          )}

          {/* Collapsible Reading Settings Panel */}
          {settingsOpen && (
            <div className="quran-settings-panel mt-5 rounded-2xl border border-border bg-card p-5 space-y-5 text-sm">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="reader-edition" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Translation language
                  </label>
                  <select
                    id="reader-edition"
                    value={readerSettings.edition}
                    onChange={(e) => updateReaderSettings({ edition: e.target.value })}
                  >
                    {QURAN_EDITIONS.map((ed) => (
                      <option key={ed.id} value={ed.id}>
                        {ed.languageLabel} — {ed.translator}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Reading theme
                  </div>
                  <div className="quran-segmented grid grid-cols-4 gap-1.5">
                    {(['system', 'light', 'dark', 'sepia'] as ReaderTheme[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={readerSettings.theme === t}
                        onClick={() => updateReaderSettings({ theme: t })}
                        className="cursor-pointer rounded-lg border border-border px-2 py-2 text-xs font-medium capitalize text-foreground hover:bg-accent/50"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-5">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Arabic text size
                  </div>
                  <div className="quran-segmented flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={readerSettings.arabicSize === n}
                        onClick={() => updateReaderSettings({ arabicSize: n })}
                        className="flex-1 cursor-pointer rounded-lg border border-border py-1.5 text-xs font-medium"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Translation size
                  </div>
                  <div className="quran-segmented flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={readerSettings.translationSize === n}
                        onClick={() => updateReaderSettings({ translationSize: n })}
                        className="flex-1 cursor-pointer rounded-lg border border-border py-1.5 text-xs font-medium"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Line spacing
                  </div>
                  <div className="quran-segmented grid grid-cols-3 gap-1.5">
                    {(['compact', 'comfortable', 'spacious'] as ReaderSpacing[]).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        aria-pressed={readerSettings.spacing === sp}
                        onClick={() => updateReaderSettings({ spacing: sp })}
                        className="cursor-pointer rounded-lg border border-border py-1.5 text-[11px] font-medium capitalize"
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-xs text-muted-foreground border-t border-border pt-3">
                {edition.languageLabel} · {edition.translator} · A translation conveys the meaning; the Quran itself is the Arabic text.
              </div>
            </div>
          )}

          {/* Body */}
          {loading && (
            <div className="py-20 text-center text-sm text-muted-foreground">
              Loading Surah {surahMeta?.englishName}…
            </div>
          )}

          {!loading && error && (
            <div className="my-10 rounded-2xl border border-destructive/40 bg-card p-6 text-center">
              <p className="text-sm text-destructive">{error}</p>
              <Link to="/quran" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
                Back to all surahs
              </Link>
            </div>
          )}

          {!loading && data && (
            <div className="mt-6">
              {showBismillah && readerSettings.mode !== 'translation' && (
                <div
                  className="font-arabic py-6 text-center text-3xl sm:text-4xl text-foreground border-b border-border/60"
                  lang="ar"
                  dir="rtl"
                >
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </div>
              )}

              <div className="divide-y divide-border/70">
                {data.ayahs.map((ayah) => {
                  const bmId = `${data.surahNumber}:${ayah.numberInSurah}`;
                  const isBookmarked = bookmarks.some((b) => b.id === bmId);
                  const isHighlighted = targetAyahNum === ayah.numberInSurah;
                  const shareUrl = `${window.location.origin}/quran/${surahMeta?.slug}/${ayah.numberInSurah}`;
                  const hasSajdah = Boolean(ayah.sajda);

                  return (
                    <article
                      key={bmId}
                      id={`ayah-${ayah.numberInSurah}`}
                      className={`${SPACING_GAP[readerSettings.spacing]} transition-colors ${
                        isHighlighted ? 'bg-primary/5 -mx-3 px-3 rounded-xl' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-accent/60 px-2.5 py-1 font-medium tabular-nums text-primary">
                            {bmId}
                          </span>
                          <span className="text-[11px]">Juz {ayah.juz} · Page {ayah.page}</span>
                          {hasSajdah && (
                            <span className="rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 text-[10px] font-medium text-gold">
                              Sajdah
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              toggleBookmark({
                                id: bmId,
                                surahNumber: data.surahNumber,
                                surahSlug: surahMeta?.slug || String(data.surahNumber),
                                surahName: data.englishName,
                                ayahNumber: ayah.numberInSurah,
                                arabicText: ayah.arabic,
                                translationText: ayah.translation,
                                edition: readerSettings.edition,
                              })
                            }
                            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 transition-colors ${
                              isBookmarked
                                ? 'bg-accent text-primary font-medium'
                                : 'hover:bg-accent/60 hover:text-foreground'
                            }`}
                          >
                            <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                            <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Bookmark'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(shareUrl, `copy-${bmId}`)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 hover:bg-accent/60 hover:text-foreground"
                          >
                            {copiedId === `copy-${bmId}` ? (
                              <Check className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            <span className="hidden sm:inline">
                              {copiedId === `copy-${bmId}` ? 'Copied' : 'Copy link'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleShare(data.englishName, ayah.numberInSurah, shareUrl, ayah.translation)
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 hover:bg-accent/60 hover:text-foreground"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Share</span>
                          </button>
                        </div>
                      </div>

                      {readerSettings.mode !== 'translation' && (
                        <p
                          className="font-arabic text-end text-foreground leading-[2.2]"
                          style={{ fontSize: ARABIC_SIZES[readerSettings.arabicSize - 1] }}
                          lang="ar"
                          dir="rtl"
                        >
                          {ayah.arabic}
                        </p>
                      )}

                      {readerSettings.mode !== 'arabic' && (
                        <p
                          className={`text-foreground/90 leading-[1.85] ${
                            edition.rtl ? 'text-end font-arabic' : 'text-start'
                          }`}
                          style={{ fontSize: TRANS_SIZES[readerSettings.translationSize - 1] }}
                          dir={edition.rtl ? 'rtl' : 'ltr'}
                        >
                          <span className="text-muted-foreground me-1.5 tabular-nums">
                            ({ayah.numberInSurah})
                          </span>
                          {ayah.translation}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* Prev / Next Surah */}
              <div className="quran-prev-next mt-10 flex items-center justify-between gap-4 border-t border-border pt-6">
                {prevSurah ? (
                  <Link
                    to={`/quran/${prevSurah.slug}`}
                    className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground hover:bg-accent/50"
                  >
                    <ChevronLeft className="h-4 w-4 text-primary" />
                    <span>{prevSurah.englishName}</span>
                  </Link>
                ) : (
                  <span />
                )}
                {nextSurah ? (
                  <Link
                    to={`/quran/${nextSurah.slug}`}
                    className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground hover:bg-accent/50"
                  >
                    <span>{nextSurah.englishName}</span>
                    <ChevronRight className="h-4 w-4 text-primary" />
                  </Link>
                ) : (
                  <span />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
