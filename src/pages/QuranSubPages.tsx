import { Link } from 'react-router-dom';
import { Bookmark, ExternalLink, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { QURAN_EDITIONS } from '../data/quran-editions';
import { quranMeta } from '../lib/quran-api';

export function QuranBookmarksPage() {
  const { bookmarks, removeBookmark } = useApp();

  return (
    <AppShell privacyNote="Private by design. Reading choices and bookmarks stay on this device.">
      <div className="mx-auto max-w-4xl px-5 py-8 lg:px-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground mb-5 flex items-center gap-1.5">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link to="/quran" className="hover:text-foreground">Quran</Link>
          <span>/</span>
          <span className="text-foreground">Bookmarks</span>
        </nav>

        <div className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">QURAN</div>
        <h1 className="font-display mt-2 text-3xl font-medium text-foreground">Bookmarks</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your reading choices and bookmarks stay strictly on this device.
        </p>

        {bookmarks.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-border bg-card p-10 text-center">
            <Bookmark className="mx-auto h-8 w-8 text-muted-foreground/60" />
            <h2 className="mt-4 text-lg font-medium text-foreground">No ayah bookmarks yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Save ayahs while reading to return to them anytime — even offline.
            </p>
            <Link
              to="/quran"
              className="mt-5 inline-flex items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Begin reading
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {bookmarks.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-border bg-card p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <Link
                    to={`/quran/${b.surahSlug}/${b.ayahNumber}`}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    {b.surahName} {b.surahNumber}:{b.ayahNumber}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeBookmark(b.id)}
                    aria-label={`Remove bookmark ${b.id}`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
                <p className="font-arabic text-end text-2xl leading-loose text-foreground" dir="rtl" lang="ar">
                  {b.arabicText}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">{b.translationText}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export function QuranSajdahPage() {
  return (
    <AppShell privacyNote="Private by design. Reading choices and bookmarks stay on this device.">
      <div className="mx-auto max-w-5xl px-5 py-8 lg:px-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground mb-5 flex items-center gap-1.5">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link to="/quran" className="hover:text-foreground">Quran</Link>
          <span>/</span>
          <span className="text-foreground">Sajdah ayahs</span>
        </nav>

        <div className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
          TANZIL-ALIGNED METADATA
        </div>
        <h1 className="font-display mt-2 text-3xl font-medium text-foreground">Sajdah ayahs</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground leading-relaxed">
          All 15 prostration (sajdah tilawah) verses across the Quran. Consult qualified scholarly
          guidance for rulings regarding sajdah tilawah in your school of thought.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quranMeta.sajdas.map((sj) => (
            <Link
              key={`${sj.surah}:${sj.ayah}`}
              to={`/quran/${sj.surahSlug}/${sj.ayah}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/45 hover:bg-accent/40"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-xs font-semibold tabular-nums text-muted-foreground">
                  {sj.index}
                </div>
                <div className="min-w-0">
                  <div className="truncate font-medium text-foreground">{sj.surahName}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground flex items-center gap-1.5 flex-wrap">
                    <span className="tabular-nums">{sj.surah}:{sj.ayah}</span>
                    <span>·</span>
                    <span
                      className={
                        sj.type === 'obligatory' ? 'text-gold font-medium' : 'text-primary'
                      }
                    >
                      {sj.type === 'obligatory' ? 'Obligatory marker' : 'Recommended marker'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="font-arabic shrink-0 text-xl text-foreground/90" dir="rtl" lang="ar">
                {sj.arabicName.replace(/^سُورَةُ\s+/, '')}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export function QuranSourcesPage() {
  return (
    <AppShell privacyNote="Private by design. Reading choices and bookmarks stay on this device.">
      <div className="mx-auto max-w-4xl px-5 py-8 lg:px-8 lg:py-10 space-y-8">
        <div>
          <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground mb-5 flex items-center gap-1.5">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <Link to="/quran" className="hover:text-foreground">Quran</Link>
            <span>/</span>
            <span className="text-foreground">Sources &amp; licences</span>
          </nav>

          <div className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">QURAN</div>
          <h1 className="font-display mt-2 text-3xl font-medium text-foreground">
            Text and translation provenance
          </h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Source attribution and redistribution terms for the Uthmanic Arabic text, structural
            metadata, and all nine translation editions fetched and cached on-device.
          </p>
        </div>

        <section className="rounded-2xl border border-border bg-card p-6 space-y-2">
          <h2 className="text-lg font-medium text-foreground">Arabic source text</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Uthmanic Hafs Arabic text (`quran-uthmani`) served via AlQuran Cloud API, sourced from
            verified Tanzil Project verbatim text (114 surahs, 6,236 ayahs). Displayed unmodified in
            right-to-left Arabic script.
          </p>
          <a
            href="https://tanzil.net"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline pt-1"
          >
            Tanzil Project (CC BY 3.0 / verbatim-text terms)
            <ExternalLink className="h-3 w-3" />
          </a>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 space-y-2">
          <h2 className="text-lg font-medium text-foreground">Structure and locations</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Surah metadata (114 surahs), 30 Juz boundaries, Madinah mushaf page markers, revelation
            order, and 15 sajdah locations are bundled locally inside this application for instant
            offline browsing.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-medium text-foreground">Translation editions</h2>
          <p className="text-sm text-muted-foreground">
            A translation conveys an interpretation of meaning; the Quran itself is the Arabic text.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {QURAN_EDITIONS.map((ed) => (
              <div key={ed.id} className="rounded-2xl border border-border bg-card p-4 space-y-1.5">
                <h3 className="text-sm font-semibold text-foreground">{ed.languageLabel}</h3>
                <div className="text-sm text-foreground/90">{ed.translator}</div>
                <div className="text-xs text-muted-foreground">Edition ID: <code>{ed.id}</code></div>
                <div className="text-xs text-muted-foreground leading-relaxed">{ed.license}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
