import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import type { Word } from '@/types/content';
import { speak, stopSpeaking } from '@/lib/speech';
import { useSettings } from '@/store/settings';
import { cn } from '@/lib/utils';

const isLetter = (ch: string) => /\p{L}/u.test(ch);

/**
 * The end of `text` that holds the letters of parts[from..].
 * Keeps the original spaces and capitals: ("Auf Wiedersehen!", [Auf,Wie,der,se,hen], 2) → "dersehen".
 */
export function suffixFromParts(text: string, parts: string[], from: number): string {
  const need = parts.slice(from).join('').replace(/[^\p{L}]/gu, '').length;
  let count = 0;
  let i = text.length;
  while (i > 0 && count < need) {
    i--;
    if (isLetter(text[i])) count++;
  }
  return text.slice(i).replace(/[.,!?…]+$/u, '').trim();
}

/**
 * Teaches a long word in syllables: tap a part to hear it, or "build it up"
 * from the end (back-chaining): gung → digung → schuldigung → Entschuldigung.
 */
export function SyllableTrainer({ word }: { word: Word }) {
  const rate = useSettings((s) => s.rate);
  const voiceURI = useSettings((s) => s.voiceURI);
  const parts = word.parts ?? [];
  const [from, setFrom] = useState<number | null>(null); // highlighted suffix start
  const [single, setSingle] = useState<number | null>(null); // one tapped part
  const [running, setRunning] = useState(false);
  const cancelled = useRef(false);

  useEffect(() => {
    return () => {
      cancelled.current = true;
      stopSpeaking();
    };
  }, []);

  // Reset when the word changes
  useEffect(() => {
    setFrom(null);
    setSingle(null);
    setRunning(false);
  }, [word.id]);

  if (parts.length < 2) return null;
  const slow = Math.max(0.55, rate - 0.25);

  const sayPart = (i: number) => {
    cancelled.current = true;
    setRunning(false);
    setFrom(null);
    setSingle(i);
    speak(parts[i], { rate: slow, voiceURI, onEnd: () => setSingle(null) });
  };

  const buildUp = () => {
    if (running) {
      cancelled.current = true;
      stopSpeaking();
      setRunning(false);
      setFrom(null);
      return;
    }
    cancelled.current = false;
    setRunning(true);
    setSingle(null);
    const step = (k: number) => {
      if (cancelled.current) return;
      if (k < 0) {
        // Finish with the whole word at normal speed
        setFrom(0);
        speak(word.de, { rate, voiceURI, onEnd: () => { setRunning(false); setTimeout(() => setFrom(null), 900); } });
        return;
      }
      setFrom(k);
      speak(suffixFromParts(word.de, parts, k), {
        rate: slow,
        voiceURI,
        onEnd: () => setTimeout(() => step(k - 1), 700), // pause so the learner can repeat
      });
    };
    step(parts.length - 1);
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-ink-50 px-4 py-3.5 text-left dark:bg-ink-800/60">
      <p className="eyebrow mb-2.5">Say it in parts</p>
      <div className="flex flex-wrap items-center gap-1" lang="de">
        {parts.map((p, i) => {
          const lit = single === i || (from !== null && i >= from);
          return (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span className="text-ink-300" aria-hidden>·</span>}
              <button
                type="button"
                onClick={() => sayPart(i)}
                aria-label={`Hear part ${i + 1}: ${p}`}
                className={cn(
                  'rounded-lg px-2.5 py-1 font-display text-lg font-semibold transition',
                  lit ? 'bg-gold-500 text-ink-950' : 'bg-white text-ink-800 ring-1 ring-ink-200 hover:ring-gold-500 dark:bg-ink-900 dark:text-ink-100 dark:ring-ink-700',
                )}
              >
                {p}
              </button>
            </span>
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={buildUp}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-ink-900 px-3.5 text-sm font-semibold text-paper dark:bg-paper dark:text-ink-900"
        >
          {running ? <><Square size={13} fill="currentColor" /> Stop</> : <><Play size={13} fill="currentColor" /> Build it up</>}
        </button>
        <p className="text-xs text-ink-500 dark:text-ink-300">
          {running ? 'Repeat after each step…' : 'Tap a part, or build the word from the end.'}
        </p>
      </div>
    </div>
  );
}

/** Memory hint box (mnemonic). */
export function MemoryHint({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn('flex w-full max-w-md items-start gap-2.5 rounded-2xl bg-plural/8 px-4 py-3 text-left ring-1 ring-plural/20', className)}>
      <span className="text-lg leading-none" aria-hidden>🧠</span>
      <p className="text-sm text-ink-700 dark:text-ink-100">
        <span className="font-semibold text-plural">Remember: </span>
        {text}
      </p>
    </div>
  );
}
