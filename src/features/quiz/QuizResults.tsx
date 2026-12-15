import { useState } from 'react';
import { motion } from 'motion/react';
import { CircleCheck, CircleX, Sparkles } from 'lucide-react';
import type { AnswerRecord, Question } from './types';
import { ProgressRing } from '@/components/ui/Progress';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { RichText } from '@/components/ui/RichText';
import { cn } from '@/lib/utils';

/** Short label for a question in the review list. */
function questionLabel(q: Question): string {
  if (q.type === 'truefalse') return q.statement;
  if (q.type === 'match') return 'Match the pairs';
  if (q.listenOnly) return '🎧 Listening';
  return q.prompt ?? q.instruction;
}

/** Score, headline and a full list of every question with your answer and the right one. */
export function QuizResults({ records, score, xp, title, subtitle, passMark, children }: {
  records: AnswerRecord[];
  score: number;
  xp?: number;
  title?: string;
  subtitle?: string;
  /** Show pass / fail against this percentage */
  passMark?: number;
  /** Action buttons */
  children?: React.ReactNode;
}) {
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const passed = passMark === undefined ? score >= 80 : score >= passMark;
  const wrong = records.filter((r) => !r.correct).length;
  const shown = onlyMistakes ? records.filter((r) => !r.correct) : records;

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col items-center text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.4 }}>
          <ProgressRing value={score / 100} size={140} stroke={12} barClass={passed ? 'stroke-das' : 'stroke-gold-500'} label="Score">
            <span className="font-display text-4xl font-semibold tabular-nums">{score}%</span>
          </ProgressRing>
        </motion.div>
        <h2 className="mt-5 text-3xl font-semibold">
          {title ?? (score >= 80 ? 'Ausgezeichnet!' : score >= 50 ? 'Gut gemacht!' : 'Weiter üben!')}
        </h2>
        <p className="mt-1 text-ink-500 dark:text-ink-300">
          {subtitle ?? `${records.length - wrong} of ${records.length} correct${passMark !== undefined ? ` · pass mark ${passMark}%` : ''}`}
        </p>
        {xp !== undefined && xp > 0 && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold-500/12 px-3.5 py-1.5 font-semibold text-gold-600 dark:text-gold-400">
            <Sparkles size={16} /> +{xp} XP
          </p>
        )}
        {children && <div className="mt-6 flex w-full max-w-sm flex-col gap-2.5">{children}</div>}
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-xl font-semibold">Your answers</h3>
          {wrong > 0 && (
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-500">
              <input type="checkbox" checked={onlyMistakes} onChange={(e) => setOnlyMistakes(e.target.checked)} className="h-4 w-4 accent-gold-500" />
              Only mistakes ({wrong})
            </label>
          )}
        </div>
        <ol className="space-y-2">
          {shown.map((r, i) => (
            <li key={`${r.question.id}-${i}`} className={cn('rounded-2xl border p-3.5', r.correct ? 'border-das/25 bg-das/5' : 'border-die/25 bg-die/5')}>
              <div className="flex items-start gap-2.5">
                {r.correct ? <CircleCheck size={19} className="mt-0.5 shrink-0 text-das" /> : <CircleX size={19} className="mt-0.5 shrink-0 text-die" />}
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{r.question.instruction}</p>
                  <p lang="de" className="font-medium"><RichText text={questionLabel(r.question)} /></p>
                  {r.question.hint && <p className="text-sm text-ink-400">{r.question.hint}</p>}
                  {!r.correct && (
                    <p className="text-sm">
                      <span className="text-ink-400">Your answer: </span>
                      <span lang="de" className="font-medium text-die">{r.given || '—'}</span>
                    </p>
                  )}
                  <p className="text-sm">
                    <span className="text-ink-400">Correct: </span>
                    <span lang="de" className="font-semibold text-das">{r.expected}</span>
                  </p>
                  {r.note && <p className="text-sm text-ink-500 dark:text-ink-300">{r.note}</p>}
                  {!r.correct && r.question.explanation && <p className="text-sm text-ink-500 dark:text-ink-300"><RichText text={r.question.explanation} /></p>}
                </div>
                {r.question.audio && !r.question.maxPlays && <SpeakButton text={r.question.audio} size="sm" />}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
