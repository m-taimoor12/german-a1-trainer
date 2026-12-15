import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Check, Flame, GraduationCap, Mic, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { totalLessons, units } from '@/content';
import { useProgress, todayActivity, visibleStreak } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { dateKey, daysBetween, formatLongDate } from '@/lib/dates';
import { isDue } from '@/lib/srs';
import { levelFromXp, levelTitle } from '@/lib/xp';
import { nextLesson, unitProgress } from '@/lib/progression';
import { ProgressBar, ProgressRing } from '@/components/ui/Progress';
import { ButtonLink } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const SPEAK_GOAL = 10;

function greeting(): string {
  const h = new Date().getHours();
  if (h < 11) return 'Guten Morgen';
  if (h < 18) return 'Guten Tag';
  return 'Guten Abend';
}

const fade = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.05 * i, duration: 0.35 },
});

export function DashboardPage() {
  const today = dateKey();
  const { xp, lessons, cards, activity } = useProgress();
  const streak = useProgress((s) => visibleStreak(s.streak, s.lastActiveDay));
  const { dailyGoal, examDate } = useSettings();

  const day = todayActivity(activity);
  const lvl = levelFromXp(xp);
  const due = Object.values(cards).filter((c) => isDue(c, today)).length;
  const learned = Object.keys(cards).length;
  const next = nextLesson(lessons);
  const daysLeft = daysBetween(today, examDate);
  // Show the current unit and the next two (or the last three at the end)
  const start = Math.min(Math.max((next?.unit.number ?? units.length) - 1, 0), units.length - 3);
  const nearbyUnits = units.slice(start, start + 3);

  const plan = [
    {
      done: learned > 0 && due === 0,
      icon: RotateCcw,
      title: due > 0 ? `Review ${due} word${due === 1 ? '' : 's'}` : learned === 0 ? 'Review your words' : 'Review: all caught up',
      body: due > 0 ? 'Words due today, before you forget them' : learned === 0 ? 'Finish a lesson to start reviewing' : 'Come back tomorrow for more',
      to: '/review',
      cta: due > 0 ? 'Review' : undefined,
    },
    {
      done: day.lessons > 0,
      icon: BookOpen,
      title: next ? `Lesson: ${next.lesson.title}` : 'All lessons done 🎉',
      body: next ? `Unit ${next.unit.number} · ${next.unit.title}` : 'New units arrive soon',
      to: next ? `/lesson/${next.lesson.id}` : '/learn',
      cta: next ? 'Start' : undefined,
    },
    {
      done: day.spoken >= SPEAK_GOAL,
      icon: Mic,
      title: `Speak ${SPEAK_GOAL} words`,
      body: `${Math.min(day.spoken, SPEAK_GOAL)} / ${SPEAK_GOAL} spoken today`,
      to: '/speak',
      cta: day.spoken >= SPEAK_GOAL ? undefined : 'Speak',
    },
  ];

  return (
    <div className="space-y-6">
      <motion.header {...fade(0)} className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">{formatLongDate(today)}</p>
          <h1 className="text-3xl font-semibold md:text-4xl">{greeting()}! 👋</h1>
          <p className="mt-1.5 text-ink-500 dark:text-ink-300">Small steps every day. Let's learn some German.</p>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        {/* Exam countdown */}
        <motion.section {...fade(1)} className="relative overflow-hidden rounded-[var(--radius-card)] bg-ink-900 p-6 text-paper shadow-[var(--shadow-lift)] md:col-span-3 dark:bg-ink-800">
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gold-500/15 blur-2xl" aria-hidden />
          <div className="absolute bottom-0 left-0 right-0 flex h-1" aria-hidden>
            <span className="flex-1 bg-ink-950" /><span className="flex-1 bg-flag-red" /><span className="flex-1 bg-gold-500" />
          </div>
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-300">
                <GraduationCap size={15} /> Goethe A1 exam
              </p>
              <p className="mt-3 font-display text-5xl font-semibold tabular-nums">
                {Math.max(0, daysLeft)}
                <span className="ml-2 text-xl font-normal text-ink-200">{daysLeft === 1 ? 'day left' : 'days left'}</span>
              </p>
              <p className="mt-1 text-sm text-ink-200">{formatLongDate(examDate)}</p>
            </div>
            <ProgressRing
              // Share of all A1 lessons finished
              value={units.reduce((a, u) => a + unitProgress(u, lessons).completed, 0) / totalLessons}
              size={84}
              trackClass="stroke-white/10"
              label="Course progress"
            >
              <span className="text-xs leading-tight text-ink-200">
                <span className="block font-display text-lg font-semibold text-paper">{learned}</span>words
              </span>
            </ProgressRing>
          </div>
          <p className="relative mt-5 text-sm text-ink-200">
            {daysLeft > 0
              ? `Finish one lesson and your reviews every day to cover all of A1 in time.`
              : daysLeft === 0 ? 'Viel Erfolg! Good luck today! 🍀' : 'Exam done. Keep your German fresh!'}
          </p>
        </motion.section>

        {/* Daily goal */}
        <motion.section {...fade(2)} className="card flex items-center gap-5 p-6 md:col-span-2">
          <ProgressRing value={day.xp / dailyGoal} size={104} stroke={10} label="Daily goal">
            <span className="leading-tight">
              <span className="block font-display text-2xl font-semibold tabular-nums">{day.xp}</span>
              <span className="text-xs text-ink-400">/ {dailyGoal} XP</span>
            </span>
          </ProgressRing>
          <div className="min-w-0 space-y-3">
            <div>
              <p className="eyebrow">Daily goal</p>
              <p className="mt-1 font-semibold">{day.xp >= dailyGoal ? 'Goal reached! 🎉' : `${dailyGoal - day.xp} XP to go`}</p>
            </div>
            <div className="flex gap-4 text-sm">
              <span className="flex items-center gap-1.5 font-semibold text-flag-red"><Flame size={17} />{streak} day{streak === 1 ? '' : 's'}</span>
              <span className="flex items-center gap-1.5 font-semibold text-gold-600 dark:text-gold-400"><Trophy size={16} />Lv {lvl.level}</span>
            </div>
            <p className="text-xs text-ink-400">{levelTitle(lvl.level)} · {xp} XP total</p>
          </div>
        </motion.section>
      </div>

      {/* Today's plan */}
      <motion.section {...fade(3)} className="card p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles size={18} className="text-gold-500" />
          <h2 className="text-xl font-semibold">Today's plan</h2>
        </div>
        <ol className="divide-y divide-ink-100 dark:divide-ink-800">
          {plan.map((p) => (
            <li key={p.title} className="flex items-center gap-4 py-3.5">
              <span
                className={cn(
                  'grid h-11 w-11 shrink-0 place-items-center rounded-xl',
                  p.done ? 'bg-das/12 text-das' : 'bg-ink-50 text-ink-600 dark:bg-ink-800 dark:text-ink-200',
                )}
              >
                {p.done ? <Check size={20} /> : <p.icon size={19} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn('font-semibold', p.done && 'text-ink-400 line-through decoration-ink-300')}>{p.title}</p>
                <p className="truncate text-sm text-ink-500 dark:text-ink-300">{p.body}</p>
              </div>
              {p.cta && (
                <ButtonLink to={p.to} size="sm" variant={p.icon === BookOpen ? 'primary' : 'secondary'}>
                  {p.cta} <ArrowRight size={15} />
                </ButtonLink>
              )}
            </li>
          ))}
        </ol>
      </motion.section>

      {/* Units overview */}
      <motion.section {...fade(4)}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Your units</h2>
          <Link to="/learn" className="text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper">
            See all →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {nearbyUnits.map((u) => {
            const p = unitProgress(u, lessons);
            return (
              <Link key={u.id} to={`/learn/${u.id}`} className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                <div className="flex items-center gap-3">
                  <span className="text-3xl" aria-hidden>{u.emoji}</span>
                  <div className="min-w-0">
                    <p className="eyebrow">Unit {u.number}</p>
                    <p className="truncate font-display text-lg font-semibold">{u.title}</p>
                  </div>
                </div>
                <ProgressBar value={p.ratio} className="mt-4" label={`Unit ${u.number} progress`} />
                <p className="mt-2 text-xs text-ink-400">{p.completed} / {p.total} lessons</p>
              </Link>
            );
          })}
        </div>
      </motion.section>
    </div>
  );
}
