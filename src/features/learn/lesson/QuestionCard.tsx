import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CircleCheck, CircleX, Ear } from 'lucide-react';
import type { Question } from './questions';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { WordPicture } from '@/components/learning/WordBits';
import { Button } from '@/components/ui/Button';
import { RichText } from '@/components/ui/RichText';
import { genderStyles } from '@/components/learning/gender';
import { cn } from '@/lib/utils';

/**
 * One multiple-choice question. The learner taps an option (or presses 1–4),
 * sees instant feedback, then continues (button or Enter).
 */
export function QuestionCard({ question, onContinue }: {
  question: Question;
  onContinue: (correct: boolean) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const correct = picked === question.answer;

  // Each question reports its answer exactly once (double clicks / Enter repeats are ignored)
  const sent = useRef(false);
  const send = useCallback(() => {
    if (sent.current) return;
    sent.current = true;
    onContinue(picked === question.answer);
  }, [onContinue, picked, question.answer]);

  useEffect(() => {
    setPicked(null);
    sent.current = false;
  }, [question.id]);

  // Keyboard: 1–4 to answer, Enter to continue
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!answered) {
        const n = Number(e.key);
        if (n >= 1 && n <= question.options.length) setPicked(n - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        send();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, send, question.options.length]);

  const isArticle = question.kind === 'article';

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1">
        <p className="eyebrow mb-4">{question.instruction}</p>

        {/* Prompt area */}
        <div className="mb-7 flex items-center gap-4">
          {question.word && question.kind !== 'listen' && question.kind !== 'meaning' && <WordPicture word={question.word} size="md" />}
          {question.kind === 'listen' ? (
            <div className="flex items-center gap-4">
              <div className="grid h-20 w-20 place-items-center rounded-full bg-gold-500/15 text-gold-600"><Ear size={34} /></div>
              <SpeakButton text={question.audio!} size="lg" withSlow autoPlay />
            </div>
          ) : (
            <div className="min-w-0">
              <h2
                lang={question.kind === 'recall' ? 'en' : 'de'}
                className="font-display text-3xl font-semibold leading-tight sm:text-4xl"
              >
                {isArticle ? <><span className="text-ink-300">___ </span>{question.prompt}</> : <RichText text={question.prompt ?? ''} />}
              </h2>
              {question.hint && <p className="mt-1.5 text-ink-500 dark:text-ink-300">{question.hint}</p>}
              {question.audio && (
                <div className="mt-3"><SpeakButton text={question.audio} size="sm" withSlow autoPlay={question.kind === 'meaning'} /></div>
              )}
            </div>
          )}
        </div>

        {/* Options */}
        <div className={cn('grid gap-2.5', isArticle ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-2')} role="group" aria-label="Answers">
          {question.options.map((opt, i) => {
            const isRight = i === question.answer;
            const isPicked = i === picked;
            const article = isArticle ? (opt as 'der' | 'die' | 'das') : null;
            return (
              <button
                key={opt}
                type="button"
                disabled={answered}
                onClick={() => setPicked(i)}
                lang={question.germanOptions ? 'de' : 'en'}
                className={cn(
                  'group flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[1.02rem] font-medium transition disabled:cursor-default',
                  !answered && 'border-ink-100 bg-white hover:-translate-y-0.5 hover:border-ink-300 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-600',
                  answered && isRight && 'border-das bg-das/10',
                  answered && isPicked && !isRight && 'border-die bg-die/10',
                  answered && !isPicked && !isRight && 'border-ink-100 opacity-50 dark:border-ink-800',
                  isArticle && 'justify-center text-xl font-display font-semibold',
                  article && !answered && genderStyles[article].text,
                )}
              >
                {!isArticle && (
                  <kbd className="hidden h-6 w-6 shrink-0 place-items-center rounded-md border border-ink-200 text-xs text-ink-400 sm:grid dark:border-ink-700">
                    {i + 1}
                  </kbd>
                )}
                <span className="min-w-0">{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback bar */}
      {answered && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            'mt-6 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center',
            correct ? 'bg-das/12' : 'bg-die/10',
          )}
          role="status"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            {correct ? <CircleCheck className="mt-0.5 shrink-0 text-das" /> : <CircleX className="mt-0.5 shrink-0 text-die" />}
            <div className="min-w-0">
              <p className={cn('font-semibold', correct ? 'text-das' : 'text-die')}>{correct ? 'Richtig! Well done.' : 'Not quite.'}</p>
              {!correct && (
                <p className="text-sm text-ink-600 dark:text-ink-200">
                  Correct answer: <span lang={question.germanOptions ? 'de' : 'en'} className="font-semibold">{question.options[question.answer]}</span>
                </p>
              )}
              {question.explanation && <p className="text-sm text-ink-500 dark:text-ink-300"><RichText text={question.explanation} /></p>}
            </div>
          </div>
          <Button variant={correct ? 'primary' : 'danger'} onClick={send} autoFocus>
            Continue
          </Button>
        </motion.div>
      )}
    </div>
  );
}
