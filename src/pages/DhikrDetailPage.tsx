import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { BUILTIN_DHIKR } from '../data/dhikr';

export function DhikrDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { allDhikr, selectDhikr } = useApp();

  const item = allDhikr.find((d) => d.slug === slug) || BUILTIN_DHIKR[0];
  const related = BUILTIN_DHIKR.filter((d) => d.id !== item.id).slice(0, 4);

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-5 py-8 lg:px-8 lg:py-10 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/library"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            All dhikr
          </Link>
        </div>

        <header className="rounded-3xl border border-border bg-card p-6 sm:p-10 text-center">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-foreground">
            {item.name}
          </h1>
          <div className="font-arabic mt-5 text-4xl sm:text-5xl leading-relaxed text-foreground" dir="rtl" lang="ar">
            {item.arabic}
          </div>
          {item.transliteration && (
            <div className="mt-3 text-base font-medium text-primary">
              {item.transliteration}
            </div>
          )}
          <div className="mt-5 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Approximate meaning
          </div>
          <p className="mt-1 text-base sm:text-lg text-foreground/90">{item.meaning}</p>

          <button
            type="button"
            onClick={() => {
              selectDhikr(item.id, true);
              navigate('/');
            }}
            className="mt-7 inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Count this dhikr
          </button>
        </header>

        {item.explanation && (
          <section className="space-y-2">
            <h2 className="text-xl font-medium text-foreground">Explanation</h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
              {item.explanation}
            </p>
          </section>
        )}

        {item.context && (
          <section className="space-y-2">
            <h2 className="text-xl font-medium text-foreground">Context &amp; practice</h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
              {item.context}
            </p>
          </section>
        )}

        {item.reference && (
          <section className="rounded-2xl border border-border bg-card p-5 space-y-1.5">
            <h2 className="text-base font-medium text-foreground flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              Source &amp; reference
            </h2>
            <div className="text-sm font-medium text-primary">{item.reference}</div>
            <p className="text-xs text-muted-foreground">
              A concise reference summary rather than a full quoted translation or scholarly ruling.
            </p>
          </section>
        )}

        <section className="space-y-3 pt-4 border-t border-border">
          <h2 className="text-lg font-medium text-foreground">Related dhikr</h2>
          <div className="flex flex-wrap gap-2">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/dhikr/${r.slug}`}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm text-primary hover:bg-accent"
              >
                {r.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
