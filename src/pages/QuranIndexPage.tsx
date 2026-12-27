import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpDown, Bookmark, BookOpen, ChevronRight, Scale, Search, Sparkles } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { getEditionById, QURAN_EDITIONS, QUICK_READING_LINKS } from '../data/quran-editions';
import {
  parseAyahReference,
  quranMeta,
  searchQuranPhrase,
  type SearchVerseHit,
} from '../lib/quran-api';

type BrowseTab = 'surahs' | 'juz' | 'revelation';

export function QuranIndexPage() {
  const navigate = useNavigate();
  const { readerSettings, readingProgress, updateReaderSettings } = useApp();

  const [tab, setTab] = useState<BrowseTab>('surahs');
  const [ascending, setAscending] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [phraseResults, setPhraseResults] = useState<SearchVerseHit[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchNote, setSearchNote] = useState('');

  const activeEdition = getEditionById(readerSettings.edition);

  const filteredSurahs = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    const list =
      tab === 'revelation'
        ? [...quranMeta.surahs].sort((a, b) => a.revelationOrder - b.revelationOrder)
        : [...quranMeta.surahs];
    const ordered = ascending ? list : list.reverse();
    if (!q) return ordered;
    return ordered.filter(
      (s) =>
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(q) ||
        String(s.number) === q
    );
  }, [tab, ascending, searchInput]);

  const orderedJuz = useMemo(
    () => (ascending ? quranMeta.juzs : [...quranMeta.juzs].reverse()),
    [ascending]
  );

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      setPhraseResults(null);
      setSearchNote('');
      return;
    }
    const exact = parseAyahReference(q);
    if (exact) {
      navigate(`/quran/${exact.surah.slug}/${exact.ayah}`);
      return;
    }
    if (q.length < 2) {
      setSearchNote('Enter at least two letters, or open an exact reference such as 2:255.');
      return;
    }
    setSearching(true);
    setSearchNote('');
    try {
      const hits = await searchQuranPhrase(q, readerSettings.edition);
      setPhraseResults(hits);
      if (hits.length === 0) {
        setSearchNote(`No translation verses matched “${q}” in ${activeEdition.languageLabel}.`);
      }
    } catch {
      setSearchNote('Phrase search requires an internet connection. Surah name filtering still works offline.');
      setPhraseResults(null);
    } finally {
      setSearching(false);
    }
  };

  return (
    <AppShell privacyNote="Private by design. Reading choices and bookmarks stay on this device.">
      <div className="mx-auto max-w-6xl px-5 py-8 lg:px-8 lg:py-10">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground mb-5 flex items-center gap-1.5">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <span className="text-foreground">Quran</span>
        </nav>

        <div className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
          ARABIC · 9 TRANSLATIONS
        </div>
        <h1 className="font-display mt-2 text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
          Read the Quran
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
          Uthmanic Arabic text with a verse-by-verse translation in nine languages, in a calm reading
          space built for reflection and offline continuity.
        </p>

        {/* Continue reading card */}
        {readingProgress && (
          <Link
            to={`/quran/${readingProgress.surahSlug}/${readingProgress.ayahNumber}`}
            className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-primary/35 bg-primary/5 p-4 transition-colors hover:bg-primary/10"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-primary uppercase tracking-wider">
                  Continue reading
                </div>
                <div className="truncate text-sm sm:text-base font-medium text-foreground">
                  Surah {readingProgress.surahName} · Ayah {readingProgress.ayahNumber}
                </div>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-primary" />
          </Link>
        )}

        {/* Search Bar + Edition Select */}
        <form onSubmit={handleSearch} className="mt-6 space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (!e.target.value.trim()) {
                    setPhraseResults(null);
                    setSearchNote('');
                  }
                }}
                placeholder="Surah name, 2:255, or a translation phrase"
                aria-label="Search Quran"
                className="w-full rounded-xl border border-border bg-card py-3 ps-10 pe-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <select
              aria-label="Translation language"
              value={readerSettings.edition}
              onChange={(e) => updateReaderSettings({ edition: e.target.value })}
              className="rounded-xl border border-border bg-card px-3.5 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-52"
            >
              {QURAN_EDITIONS.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.languageLabel}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={searching}
              className="cursor-pointer rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {searching ? 'Searching…' : 'Search'}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            {searchNote || 'Enter at least two letters, or open an exact reference such as 2:255.'}
          </p>
        </form>

        {/* Phrase Search Results */}
        {phraseResults && phraseResults.length > 0 && (
          <div className="mt-5 rounded-2xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                Matching verses ({phraseResults.length})
              </div>
              <button
                type="button"
                onClick={() => setPhraseResults(null)}
                className="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
              >
                Clear results
              </button>
            </div>
            <div className="divide-y divide-border/70 max-h-80 overflow-y-auto">
              {phraseResults.map((hit, idx) => (
                <Link
                  key={`${hit.surahNumber}:${hit.ayahNumber}-${idx}`}
                  to={`/quran/${hit.surahSlug}/${hit.ayahNumber}`}
                  className="block py-3 hover:bg-accent/30 px-2 rounded-lg transition-colors"
                >
                  <div className="text-xs font-medium text-primary">
                    {hit.surahName} {hit.surahNumber}:{hit.ayahNumber}
                  </div>
                  <p className="mt-1 text-sm text-foreground/90 leading-relaxed line-clamp-2">
                    {hit.text}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Utility Links */}
        <div className="mt-4 flex flex-wrap items-center gap-5 text-sm">
          <Link to="/quran/bookmarks" className="inline-flex items-center gap-1.5 text-primary hover:underline">
            <Bookmark className="h-4 w-4" />
            Bookmarks
          </Link>
          <Link to="/quran/sajdah" className="inline-flex items-center gap-1.5 text-primary hover:underline">
            <Sparkles className="h-4 w-4" />
            Sajdah ayahs
          </Link>
          <Link to="/quran/sources" className="inline-flex items-center gap-1.5 text-primary hover:underline">
            <Scale className="h-4 w-4" />
            Sources &amp; licences
          </Link>
        </div>

        {/* Quick Reading */}
        <section className="mt-8">
          <h2 className="text-base font-medium text-foreground">Quick reading</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_READING_LINKS.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className="rounded-xl border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-accent/50"
              >
                {q.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Tabs & Sort */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div role="tablist" aria-label="Quran browse order" className="flex items-center gap-4 sm:gap-6">
            {(
              [
                { id: 'surahs', label: 'Surahs' },
                { id: 'juz', label: 'Juz' },
                { id: 'revelation', label: 'Revelation order' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`cursor-pointer border-b-2 pb-2 -mb-[13px] text-sm transition-colors ${
                  tab === t.id
                    ? 'border-primary font-semibold text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAscending((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <span>{ascending ? 'Ascending' : 'Descending'}</span>
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Grid Body */}
        {tab === 'juz' ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {orderedJuz.map((j) => (
              <Link
                key={j.number}
                to={`/quran/${j.surahSlug}/${j.ayah}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/45 hover:bg-accent/40"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-sm font-medium tabular-nums text-muted-foreground group-hover:border-primary/40 group-hover:text-primary">
                    {j.number}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-foreground">Juz {j.number}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {j.surahName} {j.surah}:{j.ayah}
                    </div>
                  </div>
                </div>
                <div className="font-arabic shrink-0 text-xl text-foreground/90">{j.arabicName}</div>
              </Link>
            ))}
          </div>
        ) : (
          <>
            <div className="mt-4 text-xs text-muted-foreground">
              {filteredSurahs.length} surahs
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSurahs.map((s) => (
                <Link
                  key={s.number}
                  to={`/quran/${s.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/45 hover:bg-accent/40"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-sm font-medium tabular-nums text-muted-foreground group-hover:border-primary/40 group-hover:text-primary">
                      {tab === 'revelation' ? s.revelationOrder : s.number}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-medium text-foreground">{s.englishName}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {s.englishNameTranslation}
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground/80">
                        {s.numberOfAyahs} Ayah · {s.revelationType}
                        {tab === 'revelation' ? ` · Surah ${s.number}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="font-arabic shrink-0 text-xl text-foreground/90" dir="rtl" lang="ar">
                    {s.name.replace(/^سُورَةُ\s+/, '')}
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
