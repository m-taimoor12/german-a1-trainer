import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { germanNumber } from '@/lib/numbers';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { cn } from '@/lib/utils';

const roleStyle = {
  one: 'bg-der/12 text-der',
  and: 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300',
  ten: 'bg-die/12 text-die',
  hundred: 'bg-das/12 text-das',
  thousand: 'bg-plural/12 text-plural',
  whole: 'bg-gold-500/15 text-gold-600',
} as const;

const roleLabel = { one: 'ones', and: 'and', ten: 'tens', hundred: 'hundreds', thousand: 'thousands', whole: 'number' };

/** Slider + input that shows how a German number word is built. */
export function NumberExplorer() {
  const [n, setN] = useState(21);
  const { word, parts } = germanNumber(n);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <label className="sr-only" htmlFor="num-input">Number</label>
        <input
          id="num-input"
          type="number"
          min={0}
          max={999}
          value={n}
          onChange={(e) => setN(Math.min(999, Math.max(0, Math.floor(Number(e.target.value) || 0))))}
          className="h-14 w-28 rounded-2xl border border-ink-200 bg-white text-center font-display text-3xl font-semibold tabular-nums dark:border-ink-700 dark:bg-ink-900"
        />
        <input
          type="range"
          min={0}
          max={120}
          value={Math.min(n, 120)}
          onChange={(e) => setN(Number(e.target.value))}
          aria-label="Choose a number"
          className="h-2 flex-1 accent-gold-500"
        />
        <button
          type="button"
          onClick={() => setN(21 + Math.floor(Math.random() * 79))}
          aria-label="Random number"
          className="grid h-11 w-11 place-items-center rounded-xl border border-ink-200 text-ink-500 hover:bg-ink-50 dark:border-ink-700 dark:hover:bg-ink-800"
        >
          <Shuffle size={18} />
        </button>
      </div>

      <div className="rounded-2xl bg-ink-50 p-4 dark:bg-ink-800/50">
        <div className="flex flex-wrap items-end gap-1.5" lang="de">
          {parts.map((p, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className={cn('rounded-lg px-2.5 py-1.5 font-display text-xl font-semibold sm:text-2xl', roleStyle[p.role])}>{p.text}</span>
              <span className="text-[0.65rem] font-semibold uppercase tracking-wider text-ink-400">{roleLabel[p.role]}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p lang="de" className="min-w-0 break-all font-semibold text-ink-700 dark:text-ink-100">{n} = {word}</p>
          <SpeakButton text={String(word)} size="sm" withSlow />
        </div>
      </div>
    </div>
  );
}
