import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { stopSpeaking } from '@/lib/speech';

/** Distraction-free screen for quizzes, tests, games and the exam. */
export function FocusLayout({ title, closeTo, right, children, wide = false }: {
  title: string;
  closeTo: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="app-bg flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-ink-100 bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur dark:border-ink-800 dark:bg-paper-dark/90">
        <div className={`mx-auto flex items-center gap-3 px-4 py-3 ${wide ? 'max-w-4xl' : 'max-w-2xl'}`}>
          <Link to={closeTo} onClick={stopSpeaking} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-xl text-ink-400 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-paper">
            <X size={22} />
          </Link>
          <p className="min-w-0 flex-1 truncate font-semibold">{title}</p>
          {right}
        </div>
      </header>
      <main className={`mx-auto flex w-full flex-1 flex-col px-4 pb-10 pt-6 ${wide ? 'max-w-4xl' : 'max-w-2xl'}`}>{children}</main>
    </div>
  );
}

/** Intro card shown before a quiz/test starts. */
export function QuizIntro({ emoji, title, lines, children }: {
  emoji: string;
  title: string;
  lines: React.ReactNode[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
      <div className="grid h-24 w-24 place-items-center rounded-full bg-gold-500/15 text-5xl" aria-hidden>{emoji}</div>
      <h1 className="mt-5 text-3xl font-semibold sm:text-4xl">{title}</h1>
      <ul className="mt-4 space-y-1.5 text-ink-500 dark:text-ink-300">
        {lines.filter(Boolean).map((l, i) => <li key={i}>{l}</li>)}
      </ul>
      <div className="mt-8 flex w-full max-w-sm flex-col gap-2.5">{children}</div>
    </div>
  );
}
