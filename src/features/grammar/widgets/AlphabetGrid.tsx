import { useState } from 'react';
import { speak } from '@/lib/speech';
import { useSettings } from '@/store/settings';
import { cn } from '@/lib/utils';

// Letter, how it's said (the TTS reads the German letter name), and an example word.
const LETTERS: { l: string; say: string; ex: string; tricky?: boolean }[] = [
  { l: 'A', say: 'A', ex: 'Apfel' }, { l: 'B', say: 'B', ex: 'Buch' }, { l: 'C', say: 'C', ex: 'Café' },
  { l: 'D', say: 'D', ex: 'Danke' }, { l: 'E', say: 'E', ex: 'Essen', tricky: true }, { l: 'F', say: 'F', ex: 'Familie' },
  { l: 'G', say: 'G', ex: 'gut' }, { l: 'H', say: 'H', ex: 'Hallo' }, { l: 'I', say: 'I', ex: 'Idee', tricky: true },
  { l: 'J', say: 'J', ex: 'ja', tricky: true }, { l: 'K', say: 'K', ex: 'Kind' }, { l: 'L', say: 'L', ex: 'Land' },
  { l: 'M', say: 'M', ex: 'Mutter' }, { l: 'N', say: 'N', ex: 'Name' }, { l: 'O', say: 'O', ex: 'Oma' },
  { l: 'P', say: 'P', ex: 'Pakistan' }, { l: 'Q', say: 'Q', ex: 'Quiz' }, { l: 'R', say: 'R', ex: 'Rot', tricky: true },
  { l: 'S', say: 'S', ex: 'Sohn' }, { l: 'T', say: 'T', ex: 'Tag' }, { l: 'U', say: 'U', ex: 'Uhr' },
  { l: 'V', say: 'V', ex: 'Vater', tricky: true }, { l: 'W', say: 'W', ex: 'Wasser', tricky: true }, { l: 'X', say: 'X', ex: 'Taxi' },
  { l: 'Y', say: 'Ypsilon', ex: 'Yoga' }, { l: 'Z', say: 'Z', ex: 'Zahl', tricky: true },
  { l: 'Ä', say: 'Ä', ex: 'Ärztin', tricky: true }, { l: 'Ö', say: 'Ö', ex: 'Österreich', tricky: true },
  { l: 'Ü', say: 'Ü', ex: 'Tschüss', tricky: true }, { l: 'ß', say: 'Eszett', ex: 'heißen', tricky: true },
];

export function AlphabetGrid() {
  const rate = useSettings((s) => s.rate);
  const voiceURI = useSettings((s) => s.voiceURI);
  const [active, setActive] = useState<string | null>(null);
  const current = LETTERS.find((x) => x.l === active);

  const play = (x: (typeof LETTERS)[number]) => {
    setActive(x.l);
    speak(`${x.say}. ${x.ex}`, { rate: rate - 0.05, voiceURI });
  };

  return (
    <div>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
        {LETTERS.map((x) => (
          <button
            key={x.l}
            type="button"
            onClick={() => play(x)}
            aria-label={`Letter ${x.l}, example ${x.ex}`}
            className={cn(
              'aspect-square rounded-xl font-display text-xl font-semibold transition hover:-translate-y-0.5',
              active === x.l
                ? 'bg-ink-900 text-paper dark:bg-paper dark:text-ink-900'
                : x.tricky
                  ? 'bg-gold-500/15 text-ink-900 ring-1 ring-gold-500/40 dark:text-paper'
                  : 'bg-ink-50 text-ink-700 dark:bg-ink-800 dark:text-ink-100',
            )}
          >
            {x.l}
          </button>
        ))}
      </div>
      <p className="mt-3 h-6 text-center text-sm text-ink-500 dark:text-ink-300" aria-live="polite">
        {current ? <>
          <span className="font-semibold text-ink-900 dark:text-paper">{current.l}</span> as in{' '}
          <span lang="de" className="font-semibold text-ink-900 dark:text-paper">{current.ex}</span>
        </> : 'Tap any letter'}
      </p>
    </div>
  );
}
