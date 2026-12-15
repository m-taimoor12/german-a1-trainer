import { motion } from 'motion/react';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ProgressRing } from '@/components/ui/Progress';

const BURST = ['🎉', '⭐', '✨', '🇩🇪', '🏆', '💫', '🎊', '👏'];

export function LessonResults({ score, xp, newWords, nextHref, unitHref, onRetry }: {
  score: number;
  xp: number;
  newWords: number;
  nextHref: string | null;
  unitHref: string;
  onRetry: () => void;
}) {
  const great = score >= 80;
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center py-8 text-center">
      {/* Little celebration burst */}
      {great && BURST.map((e, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="pointer-events-none absolute top-1/3 text-2xl"
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 0], x: Math.cos((i / BURST.length) * Math.PI * 2) * 160, y: Math.sin((i / BURST.length) * Math.PI * 2) * 120, scale: 1.2 }}
          transition={{ duration: 1.4, delay: 0.2 }}
        >
          {e}
        </motion.span>
      ))}

      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.4 }}>
        <ProgressRing value={score / 100} size={150} stroke={12} barClass={great ? 'stroke-das' : 'stroke-gold-500'} label="Lesson score">
          <span className="font-display text-4xl font-semibold tabular-nums">{score}%</span>
        </ProgressRing>
      </motion.div>

      <h2 className="mt-6 text-3xl font-semibold">{great ? 'Ausgezeichnet!' : score >= 50 ? 'Gut gemacht!' : 'Weiter üben!'}</h2>
      <p className="mt-1 text-ink-500 dark:text-ink-300">
        {great ? 'Excellent work.' : score >= 50 ? 'Well done. Practice makes perfect.' : 'Keep practising, repeat this lesson anytime.'}
      </p>

      <div className="mt-6 flex gap-3">
        <div className="rounded-2xl bg-gold-500/12 px-5 py-3">
          <p className="flex items-center justify-center gap-1 font-display text-2xl font-semibold text-gold-600 dark:text-gold-400"><Sparkles size={18} />+{xp}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">XP</p>
        </div>
        {newWords > 0 && (
          <div className="rounded-2xl bg-der/10 px-5 py-3">
            <p className="font-display text-2xl font-semibold text-der">{newWords}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">to review</p>
          </div>
        )}
      </div>

      <div className="mt-8 flex w-full max-w-sm flex-col gap-2.5">
        {nextHref ? (
          <ButtonLink to={nextHref} size="lg" block>Next lesson <ArrowRight size={18} /></ButtonLink>
        ) : (
          <ButtonLink to="/learn" size="lg" block>Back to the course <ArrowRight size={18} /></ButtonLink>
        )}
        <div className="flex gap-2.5">
          <Button variant="secondary" className="flex-1" onClick={onRetry}><RotateCcw size={16} /> Repeat</Button>
          <ButtonLink to={unitHref} variant="secondary" className="flex-1">Unit overview</ButtonLink>
        </div>
      </div>
    </div>
  );
}
