import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert, CircleCheck, CircleX, Mic, Square } from 'lucide-react';
import type { Word } from '@/types/content';
import { listenErrorMessage, listenOnce, recognitionSupported, type ListenError, type ListenHandle } from '@/lib/speech';
import { scorePronunciation, type PronunciationResult } from '@/lib/pronunciation';
import { useProgress } from '@/store/progress';
import { cn, spokenText } from '@/lib/utils';

type Phase = 'idle' | 'listening' | 'done' | 'error';

/**
 * Mic button + feedback panel. The learner says the word; we compare what the
 * browser's German speech recogniser heard with the target and show a verdict.
 */
export function PronounceCheck({ word, onResult, compact = false }: {
  word: Word;
  onResult?: (r: PronunciationResult) => void;
  compact?: boolean;
}) {
  const record = useProgress((s) => s.recordPronunciation);
  const [phase, setPhase] = useState<Phase>('idle');
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gained, setGained] = useState(0);
  const handle = useRef<ListenHandle | null>(null);
  const target = spokenText(word);

  // Reset when the word changes; stop listening on unmount.
  useEffect(() => {
    setPhase('idle');
    setResult(null);
    setError(null);
    return () => handle.current?.abort();
  }, [word.id]);

  const start = async () => {
    if (phase === 'listening') {
      handle.current?.stop();
      return;
    }
    setError(null);
    setResult(null);
    setPhase('listening');
    const h = listenOnce();
    handle.current = h;
    try {
      const alts = await h.result;
      const r = scorePronunciation(target, alts);
      setResult(r);
      setGained(record(word.id, r.verdict, r.score));
      setPhase('done');
      onResult?.(r);
    } catch (e) {
      const err = e as ListenError;
      if (err === 'aborted') {
        setPhase('idle');
        return;
      }
      setError(listenErrorMessage(err));
      setPhase('error');
    }
  };

  if (!recognitionSupported) {
    return (
      <p className="flex items-start gap-2 rounded-xl bg-ink-50 px-3 py-2 text-sm text-ink-500 dark:bg-ink-800 dark:text-ink-300">
        <CircleAlert size={16} className="mt-0.5 shrink-0" />
        Pronunciation check works in Chrome or Edge. You can still listen and repeat aloud.
      </p>
    );
  }

  return (
    <div className={cn('flex flex-col items-center', compact ? 'gap-2' : 'gap-3')}>
      <button
        type="button"
        onClick={start}
        aria-label={phase === 'listening' ? 'Stop listening' : `Say: ${target}`}
        className={cn(
          'relative grid place-items-center rounded-full font-semibold transition active:scale-95',
          compact ? 'h-12 w-12' : 'h-16 w-16',
          phase === 'listening'
            ? 'bg-flag-red text-white'
            : 'bg-gold-500 text-ink-950 shadow-[0_8px_24px_-8px_rgb(212_167_44/0.7)] hover:bg-gold-400',
        )}
      >
        {phase === 'listening' && (
          <span className="absolute inset-0 animate-ping rounded-full bg-flag-red/40" aria-hidden />
        )}
        {phase === 'listening' ? <Square size={compact ? 18 : 22} fill="currentColor" /> : <Mic size={compact ? 22 : 28} />}
      </button>
      <p className="text-xs font-medium text-ink-400 dark:text-ink-300" aria-live="polite">
        {phase === 'listening' ? 'Listening… speak now' : phase === 'done' ? 'Tap to try again' : 'Tap and say it'}
      </p>

      <AnimatePresence mode="wait">
        {phase === 'done' && result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              'w-full max-w-sm rounded-2xl px-4 py-3 text-left ring-1',
              result.verdict === 'correct' && 'bg-das/10 ring-das/30',
              result.verdict === 'close' && 'bg-gold-500/12 ring-gold-500/40',
              result.verdict === 'wrong' && 'bg-die/10 ring-die/30',
            )}
            role="status"
          >
            <div className="flex items-center gap-2 font-semibold">
              {result.verdict === 'correct' && <CircleCheck size={20} className="text-das" />}
              {result.verdict === 'close' && <CircleAlert size={20} className="text-gold-600" />}
              {result.verdict === 'wrong' && <CircleX size={20} className="text-die" />}
              <span>
                {result.verdict === 'correct' ? 'Sehr gut! Correct' : result.verdict === 'close' ? 'Almost! Try once more' : 'Not quite: listen and try again'}
              </span>
              <span className="ml-auto text-sm tabular-nums text-ink-500 dark:text-ink-300">{result.score}%</span>
            </div>
            <p className="mt-2 text-sm text-ink-600 dark:text-ink-200">
              <span className="text-ink-400">We heard: </span>“{result.heard || '…'}”
            </p>
            {result.words.length > 1 && (
              <p className="mt-1.5 flex flex-wrap gap-1 text-sm">
                {result.words.map((w, i) => (
                  <span key={i} className={cn('rounded-md px-1.5 py-0.5', w.ok ? 'bg-das/15 text-das' : 'bg-die/15 text-die')}>
                    {w.text}
                  </span>
                ))}
              </p>
            )}
            {result.note && <p className="mt-1.5 text-sm text-ink-500 dark:text-ink-300">{result.note}</p>}
            {gained > 0 && <p className="mt-1.5 text-xs font-semibold text-gold-600 dark:text-gold-400">+{gained} XP</p>}
          </motion.div>
        )}
        {phase === 'error' && error && (
          <motion.p key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-sm text-center text-sm text-die" role="alert">
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
