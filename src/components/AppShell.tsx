import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Compass,
  History,
  Info,
  Library,
  Settings,
  ShieldCheck,
  CircleDot,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

interface AppShellProps {
  children: React.ReactNode;
  privacyNote?: string;
}

export function AppShell({ children, privacyNote }: AppShellProps) {
  const { strings } = useApp();

  const navItems = [
    { to: '/', label: strings.nav.counter, icon: CircleDot, end: true },
    { to: '/quran', label: strings.nav.quran, icon: BookOpen },
    { to: '/qibla', label: strings.nav.qibla, icon: Compass },
    { to: '/library', label: strings.nav.library, icon: Library },
    { to: '/history', label: strings.nav.history, icon: History },
    { to: '/stats', label: strings.nav.stats, icon: BarChart3 },
    { to: '/settings', label: strings.nav.settings, icon: Settings },
    { to: '/about', label: strings.nav.about, icon: Info },
  ];

  const mobileItems = [
    { to: '/', label: strings.nav.counter, icon: CircleDot, end: true },
    { to: '/quran', label: strings.nav.quran, icon: BookOpen },
    { to: '/library', label: strings.nav.library, icon: Library },
    { to: '/history', label: strings.nav.history, icon: History },
    { to: '/settings', label: strings.nav.settings, icon: Settings },
  ];

  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:border-e lg:border-border lg:bg-card/50 lg:sticky lg:top-0 lg:h-dvh">
        <div className="px-5 pt-6 pb-5">
          <Link to="/" className="flex items-center gap-3 group">
            <BrandMark className="h-9 w-9 text-primary transition-transform group-hover:scale-105" />
            <div>
              <div className="font-display text-base font-semibold leading-tight tracking-tight text-foreground">
                TASBIH
              </div>
              <div className="text-[10px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
                ONLINE
              </div>
            </div>
          </Link>
        </div>

        <nav aria-label="Main" className="flex-1 space-y-1 px-3 py-2 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent text-primary'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="rounded-xl bg-muted/50 p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>{strings.privacyBadgeTitle}</span>
            </div>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              {privacyNote || strings.privacyBadgeDesc}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark className="h-8 w-8 text-primary" />
            <span className="font-display text-base font-semibold text-foreground">
              Tasbih Online
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <Link
              to="/qibla"
              aria-label={strings.nav.qibla}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Compass className="h-4 w-4" />
            </Link>
            <Link
              to="/stats"
              aria-label={strings.nav.stats}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <BarChart3 className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 pb-24 lg:pb-12">{children}</main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border bg-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md lg:hidden"
        >
          {mobileItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span className="max-w-[70px] truncate">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
