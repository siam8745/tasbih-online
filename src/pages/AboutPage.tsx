import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';

export function AboutPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-5 py-8 lg:px-8 lg:py-10 space-y-10">
        <header>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
            About Tasbih Online
          </h1>
          <p className="mt-3 text-base text-muted-foreground leading-relaxed">
            A calm, distraction-free companion for daily remembrance — open it, choose a dhikr, and
            count at your own pace.
          </p>
        </header>

        <section className="space-y-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
          <p>
            Built for everyday use: a generous tap target, effortless correction with Decrease and
            Undo, keyboard support, a full Quran reader in nine translations, an accurate Qibla
            compass, and nothing competing for your attention.
          </p>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6 space-y-3">
          <h2 className="text-lg font-medium text-foreground">Your privacy</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            There is no mandatory registration, no account, and no tracking. Your active counts,
            session history, custom dhikr, Quran bookmarks, Qibla location, and preferences stay
            exclusively inside IndexedDB in your browser. Nothing is uploaded to a remote server.
            Use <Link to="/settings" className="text-primary hover:underline">Export backup</Link> in
            Settings whenever you want to back up or move your data.
          </p>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6 space-y-3">
          <h2 className="text-lg font-medium text-foreground">About the content</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Arabic texts are kept visually separate from transliterations and approximate English
            meanings. Quran Arabic text and nine translations are retrieved from publicly
            redistributed AlQuran Cloud / Tanzil-aligned editions and cached locally for offline
            continuity.
          </p>
          <Link to="/quran/sources" className="inline-block text-sm font-medium text-primary hover:underline">
            Content integrity &amp; sources
          </Link>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6 space-y-3">
          <h2 className="text-lg font-medium text-foreground">Install it as an app</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            On Android Chrome, open the browser menu and select <strong>Add to Home screen</strong>.
            On iPhone Safari, tap <strong>Share → Add to Home Screen</strong>. Once cached, the
            counter works smoothly offline.
          </p>
        </section>

        <div className="border-t border-border pt-8 text-center">
          <div className="font-display text-2xl sm:text-3xl font-medium text-foreground">
            Count. Remember.
            <br />
            <span className="text-primary italic">Be Closer.</span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
