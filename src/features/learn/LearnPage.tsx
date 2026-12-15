import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, ChevronRight, GraduationCap, Lock, Trophy } from 'lucide-react';
import { units, unitWords } from '@/content';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { isFinalExamOpen, isUnitUnlocked, unitProgress } from '@/lib/progression';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressRing } from '@/components/ui/Progress';
import { cn } from '@/lib/utils';

const LEVELS = [
  { id: 'A1', name: 'Anfänger', en: 'Beginner' },
  { id: 'A2', name: 'Grundlagen', en: 'Elementary' },
  { id: 'B1', name: 'Mittelstufe', en: 'Intermediate' },
];

/** Level map (A1 → A2 → B1) and the A1 course path with unit tests. */
export function LearnPage() {
  const lessons = useProgress((s) => s.lessons);
  const tests = useProgress((s) => s.unitTests);
  const levelsPassed = useProgress((s) => s.exam.levelsPassed);
  const unlockAll = useSettings((s) => s.unlockAll);
  const testsPassed = units.filter((u) => tests[u.id]?.passed).length;
  const examOpen = isFinalExamOpen(tests, unlockAll);

  return (
    <div>
      <PageHeader eyebrow="Course" title="Your learning path" description="Finish each unit's lessons, pass its test to open the next unit, then pass the final exam to unlock the next level." />

      {/* Shortcuts (handy on phones, where the sidebar is hidden) */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { to: '/topics', label: '🧩 Topics' },
          { to: '/words', label: '🔤 Words' },
          { to: '/grammar', label: '📐 Grammar' },
          { to: '/plan', label: '📅 Study plan' },
        ].map((l) => (
          <Link key={l.to} to={l.to} className="rounded-full bg-white px-3.5 py-2 text-sm font-semibold shadow-sm ring-1 ring-ink-100 transition hover:ring-gold-500 dark:bg-ink-900 dark:ring-ink-800">{l.label}</Link>
        ))}
      </div>

      {/* Level map */}
      <section className="mb-8 grid grid-cols-3 gap-2 sm:gap-3" aria-label="Levels">
        {LEVELS.map((lvl, i) => {
          const passed = levelsPassed.includes(lvl.id);
          const open = i === 0 || levelsPassed.includes(LEVELS[i - 1].id);
          const current = open && !passed;
          return (
            <div
              key={lvl.id}
              className={cn(
                'relative rounded-2xl border-2 p-3 sm:p-4',
                current ? 'border-gold-500 bg-gold-500/8' : passed ? 'border-das/40 bg-das/5' : 'border-ink-100 opacity-60 dark:border-ink-800',
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-bold sm:text-3xl">{lvl.id}</span>
                {passed ? <Trophy size={18} className="text-das" /> : open ? <span className="h-2.5 w-2.5 rounded-full bg-gold-500" aria-label="Current level" /> : <Lock size={16} className="text-ink-300" />}
              </div>
              <p className="mt-1 text-xs font-semibold sm:text-sm">{lvl.name}</p>
              <p className="text-[0.7rem] text-ink-400 sm:text-xs">
                {passed ? 'Passed ✓' : current ? `${testsPassed}/${units.length} unit tests` : i === 1 ? 'Pass the A1 exam' : 'Coming later'}
              </p>
            </div>
          );
        })}
      </section>

      <h2 className="mb-3 text-xl font-semibold">Level A1 · 12 units</h2>
      <ol className="relative space-y-3">
        <span className="absolute bottom-6 left-[2.15rem] top-6 w-px bg-ink-200 dark:bg-ink-800" aria-hidden />

        {units.map((unit, i) => {
          const p = unitProgress(unit, lessons);
          const open = isUnitUnlocked(unit, lessons, unlockAll, tests);
          const test = tests[unit.id];
          const done = Boolean(test?.passed);
          const inner = (
            <>
              <ProgressRing value={done ? 1 : p.ratio * 0.9} size={58} stroke={5} barClass={done ? 'stroke-das' : 'stroke-gold-500'} label={`Unit ${unit.number} progress`}>
                <span className="text-2xl" aria-hidden>{done ? '✅' : unit.emoji}</span>
              </ProgressRing>
              <div className="min-w-0 flex-1">
                <p className="eyebrow">Unit {unit.number} · {unit.titleEn}</p>
                <p className="mt-0.5 font-display text-xl font-semibold">{unit.title}</p>
                <p className="mt-1 text-xs text-ink-400">
                  {p.completed}/{p.total} lessons · {unitWords(unit).length} words
                  {test && <> · test {done ? <span className="font-semibold text-das">passed {test.best}%</span> : <span className="text-die">{test.best}% (need 70%)</span>}</>}
                  {!test && p.ratio === 1 && <span className="font-semibold text-gold-600"> · test ready!</span>}
                </p>
              </div>
              {open ? (done ? <Check className="text-das" /> : <ChevronRight className="text-ink-300 transition group-hover:translate-x-0.5" />) : <Lock size={18} className="text-ink-300" aria-label="Locked" />}
            </>
          );
          return (
            <motion.li key={unit.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * 0.03, 0.3) }} className="relative">
              {open ? (
                <Link to={`/learn/${unit.id}`} className="card group flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] sm:p-5">{inner}</Link>
              ) : (
                <div className="card flex items-center gap-4 p-4 opacity-60 sm:p-5" aria-disabled>{inner}</div>
              )}
            </motion.li>
          );
        })}

        {/* Final exam at the end of the path */}
        <li className="relative">
          <Link
            to="/exam"
            className={cn(
              'flex items-center gap-4 rounded-[var(--radius-card)] p-4 transition sm:p-5',
              examOpen ? 'bg-ink-900 text-paper shadow-[var(--shadow-lift)] hover:-translate-y-0.5 dark:bg-ink-800' : 'border-2 border-dashed border-ink-200 dark:border-ink-800',
            )}
          >
            <div className={cn('grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full', examOpen ? 'bg-gold-500 text-ink-950' : 'bg-ink-100 text-ink-400 dark:bg-ink-800')}>
              <GraduationCap size={28} />
            </div>
            <div className="min-w-0 flex-1">
              <p className={cn('eyebrow', examOpen && 'text-gold-300')}>Final · Goethe A1 format</p>
              <p className="mt-0.5 font-display text-xl font-semibold">A1 Abschlussprüfung</p>
              <p className={cn('mt-1 text-xs', examOpen ? 'text-ink-200' : 'text-ink-400')}>
                {levelsPassed.includes('A1') ? 'Passed! A2 is unlocked 🎉' : examOpen ? 'Open: pass 60% to unlock A2' : `Opens after all ${units.length} unit tests · practise sections anytime`}
              </p>
            </div>
            <ChevronRight className={examOpen ? 'text-gold-300' : 'text-ink-300'} />
          </Link>
        </li>
      </ol>
    </div>
  );
}
