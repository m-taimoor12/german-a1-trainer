import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, CalendarDays, Dumbbell, Flame, GraduationCap, House, Languages, LayoutGrid, Mic, RotateCcw, Settings, Sigma } from 'lucide-react';
import { useEffect } from 'react';
import { useProgress, visibleStreak } from '@/store/progress';
import { levelFromXp, levelTitle } from '@/lib/xp';
import { ProgressBar } from '@/components/ui/Progress';
import { cn } from '@/lib/utils';

/** Bottom bar on phones */
const NAV = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/practice', label: 'Practice', icon: Dumbbell },
  { to: '/review', label: 'Review', icon: RotateCcw },
  { to: '/speak', label: 'Speak', icon: Mic },
];

/** Full sidebar on desktop */
const SIDEBAR = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/topics', label: 'Topics', icon: LayoutGrid },
  { to: '/practice', label: 'Practice', icon: Dumbbell },
  { to: '/exam', label: 'Exam trainer', icon: GraduationCap },
  { to: '/review', label: 'Review', icon: RotateCcw },
  { to: '/speak', label: 'Speak', icon: Mic },
  { to: '/words', label: 'Words', icon: Languages },
  { to: '/grammar', label: 'Grammar', icon: Sigma },
  { to: '/plan', label: 'Study plan', icon: CalendarDays },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Brand({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-ink-900 dark:bg-paper">
        <span className="font-display text-lg font-bold text-paper dark:text-ink-900">W</span>
        <span className="absolute bottom-1 left-1.5 right-1.5 flex h-[3px] overflow-hidden rounded-full" aria-hidden>
          <span className="flex-1 bg-ink-500" />
          <span className="flex-1 bg-flag-red" />
          <span className="flex-1 bg-gold-500" />
        </span>
      </div>
      <div className="leading-none">
        <p className="font-display text-xl font-semibold tracking-tight">Wortweg</p>
        <p className="mt-0.5 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-ink-400">Deutsch A1</p>
      </div>
    </div>
  );
}

function StatsMini() {
  const xp = useProgress((s) => s.xp);
  const streak = useProgress((s) => visibleStreak(s.streak, s.lastActiveDay));
  const lvl = levelFromXp(xp);
  return (
    <div className="rounded-2xl border border-ink-100 bg-white/60 p-4 dark:border-ink-800 dark:bg-ink-900/60">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">Level {lvl.level}</span>
        <span className="flex items-center gap-1 font-semibold text-flag-red">
          <Flame size={16} /> {streak}
        </span>
      </div>
      <p className="mb-2 text-xs text-ink-400">{levelTitle(lvl.level)}</p>
      <ProgressBar value={lvl.progress} label="Level progress" />
      <p className="mt-1.5 text-xs tabular-nums text-ink-400">{lvl.current} / {lvl.needed} XP</p>
    </div>
  );
}

export function AppShell() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app-bg min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink-900 focus:px-3 focus:py-2 focus:text-paper">
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-ink-100 bg-paper/80 px-5 py-6 backdrop-blur lg:flex dark:border-ink-800 dark:bg-paper-dark/80">
        <Brand />
        <nav className="mt-8 flex flex-col gap-0.5 overflow-y-auto" aria-label="Main">
          {SIDEBAR.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2 text-[0.93rem] font-medium transition',
                  isActive
                    ? 'bg-ink-900 text-paper shadow-sm dark:bg-paper dark:text-ink-900'
                    : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-paper',
                )
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto pt-4">
          <StatsMini />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-100 bg-paper/85 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur lg:hidden dark:border-ink-800 dark:bg-paper-dark/85">
        <Brand />
        <NavLink to="/settings" aria-label="Settings" className="grid h-10 w-10 place-items-center rounded-xl text-ink-500 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800">
          <Settings size={20} />
        </NavLink>
      </header>

      <main id="main" className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:mr-0 lg:max-w-none lg:px-12 lg:pb-16 lg:pt-10">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-ink-100 bg-paper/92 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden dark:border-ink-800 dark:bg-paper-dark/92"
      >
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-2.5 text-[0.7rem] font-semibold transition',
                isActive ? 'text-ink-900 dark:text-paper' : 'text-ink-400',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn('grid h-8 w-12 place-items-center rounded-full transition', isActive && 'bg-gold-500/20')}>
                  <Icon size={20} />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
