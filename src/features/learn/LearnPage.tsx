import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, ChevronRight, Lock } from 'lucide-react';
import { units, upcomingUnits, unitWords } from '@/content';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { isUnitUnlocked, unitProgress } from '@/lib/progression';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressRing } from '@/components/ui/Progress';
import { cn } from '@/lib/utils';

/** The course path: every A1 unit in order. */
export function LearnPage() {
  const lessons = useProgress((s) => s.lessons);
  const unlockAll = useSettings((s) => s.unlockAll);

  return (
    <div>
      <PageHeader
        eyebrow="Course"
        title="Your A1 path"
        description="12 units that cover the Goethe A1 syllabus. Finish a unit to open the next one."
      />

      <ol className="relative space-y-3">
        {/* Vertical path line */}
        <span className="absolute bottom-6 left-[2.15rem] top-6 w-px bg-ink-200 dark:bg-ink-800" aria-hidden />

        {units.map((unit, i) => {
          const p = unitProgress(unit, lessons);
          const open = isUnitUnlocked(unit, lessons, unlockAll);
          const done = p.ratio === 1;
          const inner = (
            <>
              <ProgressRing value={p.ratio} size={58} stroke={5} barClass={done ? 'stroke-das' : 'stroke-gold-500'} label={`Unit ${unit.number} progress`}>
                <span className="text-2xl" aria-hidden>{done ? '✅' : unit.emoji}</span>
              </ProgressRing>
              <div className="min-w-0 flex-1">
                <p className="eyebrow">Unit {unit.number} · {unit.titleEn}</p>
                <p className="mt-0.5 font-display text-xl font-semibold">{unit.title}</p>
                <p className="mt-1 line-clamp-1 text-sm text-ink-500 dark:text-ink-300">{unit.description}</p>
                <p className="mt-1.5 text-xs text-ink-400">
                  {p.completed}/{p.total} lessons · {unitWords(unit).length} words & phrases
                </p>
              </div>
              {open ? (
                done ? <Check className="text-das" /> : <ChevronRight className="text-ink-300 transition group-hover:translate-x-0.5" />
              ) : (
                <Lock size={18} className="text-ink-300" aria-label="Locked" />
              )}
            </>
          );
          return (
            <motion.li key={unit.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="relative">
              {open ? (
                <Link to={`/learn/${unit.id}`} className="card group flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] sm:p-5">
                  {inner}
                </Link>
              ) : (
                <div className="card flex items-center gap-4 p-4 opacity-60 sm:p-5" aria-disabled>
                  {inner}
                </div>
              )}
            </motion.li>
          );
        })}

        {upcomingUnits.map((u) => (
          <li key={u.number} className="relative">
            <div className="flex items-center gap-4 rounded-[var(--radius-card)] border border-dashed border-ink-200 bg-white/40 p-4 sm:p-5 dark:border-ink-800 dark:bg-ink-900/30">
              <div className={cn('grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full bg-ink-100 text-2xl grayscale dark:bg-ink-800')} aria-hidden>
                {u.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <p className="eyebrow">Unit {u.number} · {u.titleEn}</p>
                <p className="mt-0.5 font-display text-xl font-semibold text-ink-400">{u.title}</p>
              </div>
              <span className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-400 dark:bg-ink-800">Coming soon</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
