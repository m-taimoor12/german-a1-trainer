import { useState } from 'react';
import { Minus, Plus, Shuffle } from 'lucide-react';
import { everydayTime, officialTime } from '@/lib/time';
import { SpeakButton } from '@/components/learning/SpeakButton';

/** Analog + digital clock that shows both ways of telling the time in German. */
export function ClockWidget() {
  const [h, setH] = useState(9);
  const [m, setM] = useState(30);

  const shift = (mins: number) => {
    const total = (h * 60 + m + mins + 24 * 60) % (24 * 60);
    setH(Math.floor(total / 60));
    setM(total % 60);
  };
  const random = () => {
    setH(Math.floor(Math.random() * 24));
    setM(Math.floor(Math.random() * 12) * 5);
  };

  const minuteAngle = m * 6;
  const hourAngle = (h % 12) * 30 + m * 0.5;
  const official = `Es ist ${officialTime(h, m)}.`;
  const everyday = `Es ist ${everydayTime(h, m)}.`;
  const hand = (angle: number, len: number, w: number, cls: string) => (
    <line x1="50" y1="50" x2={50 + len * Math.sin((angle * Math.PI) / 180)} y2={50 - len * Math.cos((angle * Math.PI) / 180)} strokeWidth={w} strokeLinecap="round" className={cls} />
  );

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <svg viewBox="0 0 100 100" className="h-40 w-40 shrink-0" role="img" aria-label={`Clock showing ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`}>
        <circle cx="50" cy="50" r="47" className="fill-white stroke-ink-200 dark:fill-ink-900 dark:stroke-ink-700" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return <line key={i} x1={50 + 40 * Math.sin(a)} y1={50 - 40 * Math.cos(a)} x2={50 + 44 * Math.sin(a)} y2={50 - 44 * Math.cos(a)} strokeWidth={i % 3 === 0 ? 2.5 : 1.2} className="stroke-ink-400" />;
        })}
        {hand(hourAngle, 24, 4, 'stroke-ink-900 dark:stroke-paper transition-all duration-300')}
        {hand(minuteAngle, 36, 2.5, 'stroke-gold-500 transition-all duration-300')}
        <circle cx="50" cy="50" r="3" className="fill-flag-red" />
      </svg>

      <div className="w-full min-w-0 space-y-3">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => shift(-5)} aria-label="5 minutes earlier" className="grid h-10 w-10 place-items-center rounded-xl border border-ink-200 hover:bg-ink-50 dark:border-ink-700 dark:hover:bg-ink-800"><Minus size={16} /></button>
          <span className="w-24 text-center font-display text-3xl font-semibold tabular-nums">
            {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}
          </span>
          <button type="button" onClick={() => shift(5)} aria-label="5 minutes later" className="grid h-10 w-10 place-items-center rounded-xl border border-ink-200 hover:bg-ink-50 dark:border-ink-700 dark:hover:bg-ink-800"><Plus size={16} /></button>
          <button type="button" onClick={random} aria-label="Random time" className="ml-auto grid h-10 w-10 place-items-center rounded-xl border border-ink-200 hover:bg-ink-50 dark:border-ink-700 dark:hover:bg-ink-800"><Shuffle size={16} /></button>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-der/8 px-3.5 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[0.65rem] font-bold uppercase tracking-wider text-der">Official (train, radio, TV)</p>
            <p lang="de" className="font-semibold">{official}</p>
          </div>
          <SpeakButton text={official} size="sm" />
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-gold-500/12 px-3.5 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">Everyday speech</p>
            <p lang="de" className="font-semibold">{everyday}</p>
          </div>
          <SpeakButton text={everyday} size="sm" />
        </div>
      </div>
    </div>
  );
}
