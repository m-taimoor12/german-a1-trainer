import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Volume2 } from 'lucide-react';
import { germanNumber } from '@/lib/numbers';
import { everydayTime, officialTime } from '@/lib/time';
import { speak } from '@/lib/speech';
import { useSettings } from '@/store/settings';
import { cn, shuffle } from '@/lib/utils';
import { GameHud, type GameProps } from './gameKit';

/* ======================= Zahlen hunt ======================= */

/** Numbers that are easy to mix up: 46 ↔ 64, 13 ↔ 30, 17 ↔ 70 … */
function confusable(n: number): number[] {
  const set = new Set<number>();
  const t = Math.floor(n / 10);
  const o = n % 10;
  if (n >= 13 && n < 100 && o > 0 && t > 0) set.add(o * 10 + t); // swapped digits
  if (n >= 13 && n <= 19) set.add((n - 10) * 10); // 13 ↔ 30
  if (n % 10 === 0 && n >= 30 && n <= 90) set.add(n / 10 + 10); // 30 ↔ 13
  set.add(n + 1);
  set.add(Math.max(0, n - 1));
  set.add(n + 10 <= 99 ? n + 10 : n - 10);
  set.delete(n);
  return shuffle([...set]).slice(0, 3);
}

function makeRound(): { n: number; options: number[] } {
  // Mostly the tricky range 13–99
  const n = Math.random() < 0.2 ? Math.floor(Math.random() * 13) : 13 + Math.floor(Math.random() * 87);
  const wrong = confusable(n);
  while (wrong.length < 3) {
    const r = Math.floor(Math.random() * 100);
    if (r !== n && !wrong.includes(r)) wrong.push(r);
  }
  return { n, options: shuffle([n, ...wrong]) };
}

/** Listen to a German number and tap the right digits. 12 rounds. */
export function NumberHunt({ onEnd }: GameProps) {
  const ROUNDS = 12;
  const rate = useSettings((s) => s.rate);
  const voiceURI = useSettings((s) => s.voiceURI);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const r = useMemo(() => makeRound(), [round]);
  const misses = useRef<string[]>([]);

  const play = () => speak(germanNumber(r.n).word, { rate, voiceURI });
  useEffect(() => {
    const t = setTimeout(play, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const choose = (x: number) => {
    if (picked !== null) return;
    setPicked(x);
    const ok = x === r.n;
    const total = score + (ok ? 1 : 0);
    if (ok) setScore(total);
    else misses.current.push(`${r.n} = ${germanNumber(r.n).word}`);
    setTimeout(() => {
      if (round + 1 >= ROUNDS) onEnd(total, misses.current.length ? `Tricky ones: ${misses.current.join(' · ')}` : 'Perfect listening!');
      else { setRound(round + 1); setPicked(null); }
    }, ok ? 700 : 1600);
  };

  return (
    <div>
      <GameHud score={score} total={ROUNDS} />
      <motion.div key={round} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card flex flex-col items-center px-6 py-8 text-center">
        <p className="text-sm font-semibold text-ink-400">Round {round + 1} of {ROUNDS}</p>
        <button type="button" onClick={play} className="mt-4 grid h-24 w-24 place-items-center rounded-full bg-ink-900 text-paper transition hover:scale-105 dark:bg-paper dark:text-ink-900" aria-label="Play the number again">
          <Volume2 size={40} />
        </button>
        <p className="mt-3 text-sm text-ink-500">Which number do you hear?</p>
        {picked !== null && <p lang="de" className={cn('mt-2 font-semibold', picked === r.n ? 'text-das' : 'text-die')}>{r.n} = {germanNumber(r.n).word}</p>}
      </motion.div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {r.options.map((x) => (
          <button
            key={x}
            type="button"
            onClick={() => choose(x)}
            className={cn(
              'h-20 rounded-2xl border-2 font-display text-4xl font-semibold tabular-nums transition active:scale-95',
              picked === null ? 'border-ink-100 bg-white hover:border-gold-500 dark:border-ink-800 dark:bg-ink-900' : x === r.n ? 'border-das bg-das/10' : x === picked ? 'border-die bg-die/10' : 'border-ink-100 opacity-40 dark:border-ink-800',
            )}
          >
            {x}
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-ink-400">Trick: in 21–99 you hear the ones FIRST (sechsundvierzig = 6 + 40 = 46).</p>
    </div>
  );
}

/* ======================= Uhrzeit ======================= */

function MiniClock({ h, m }: { h: number; m: number }) {
  const hand = (angle: number, len: number, w: number, cls: string) => (
    <line x1="50" y1="50" x2={50 + len * Math.sin((angle * Math.PI) / 180)} y2={50 - len * Math.cos((angle * Math.PI) / 180)} strokeWidth={w} strokeLinecap="round" className={cls} />
  );
  return (
    <svg viewBox="0 0 100 100" className="h-44 w-44" role="img" aria-label="Clock">
      <circle cx="50" cy="50" r="47" className="fill-white stroke-ink-200 dark:fill-ink-900 dark:stroke-ink-700" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <line key={i} x1={50 + 40 * Math.sin(a)} y1={50 - 40 * Math.cos(a)} x2={50 + 44 * Math.sin(a)} y2={50 - 44 * Math.cos(a)} strokeWidth={i % 3 === 0 ? 2.5 : 1.2} className="stroke-ink-400" />;
      })}
      {hand((h % 12) * 30 + m * 0.5, 24, 4, 'stroke-ink-900 dark:stroke-paper')}
      {hand(m * 6, 36, 2.5, 'stroke-gold-500')}
      <circle cx="50" cy="50" r="3" className="fill-flag-red" />
    </svg>
  );
}

/** Read the clock: choose the everyday German time. 10 rounds. */
export function ClockGame({ onEnd }: GameProps) {
  const ROUNDS = 10;
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const r = useMemo(() => {
    const h = 1 + Math.floor(Math.random() * 12);
    const m = [0, 15, 30, 45, 5, 10, 20, 40, 50, 55, 25, 35][Math.floor(Math.random() * 12)];
    const right = everydayTime(h, m);
    const wrong = new Set<string>();
    // Classic mistakes: halb one hour off, vor/nach swapped, neighbours
    wrong.add(everydayTime(h - 1, m === 30 ? 30 : m));
    wrong.add(everydayTime(h, (m + 30) % 60));
    wrong.add(everydayTime(h, (60 - m) % 60));
    wrong.add(everydayTime(h + 1, m));
    wrong.delete(right);
    const options = shuffle([right, ...shuffle([...wrong]).slice(0, 3)]);
    return { h, m, right, options };
  }, [round]);

  const choose = (o: string) => {
    if (picked) return;
    setPicked(o);
    const ok = o === r.right;
    speak(`Es ist ${r.right}.`);
    const total = score + (ok ? 1 : 0);
    if (ok) setScore(total);
    setTimeout(() => {
      if (round + 1 >= ROUNDS) onEnd(total, `${total} of ${ROUNDS} clocks read correctly`);
      else { setRound(round + 1); setPicked(null); }
    }, ok ? 900 : 1800);
  };

  return (
    <div>
      <GameHud score={score} total={ROUNDS} />
      <div className="card flex flex-col items-center px-6 py-6">
        <p className="mb-2 text-sm font-semibold text-ink-400">Wie spät ist es?</p>
        <MiniClock h={r.h} m={r.m} />
        {picked && <p className="mt-2 text-sm text-ink-500">Official: <span lang="de" className="font-semibold">{officialTime(r.h, r.m)}</span></p>}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {r.options.map((o) => (
          <button
            key={o}
            type="button"
            lang="de"
            onClick={() => choose(o)}
            className={cn(
              'min-h-14 rounded-2xl border-2 px-4 font-semibold transition',
              !picked ? 'border-ink-100 bg-white hover:border-gold-500 dark:border-ink-800 dark:bg-ink-900' : o === r.right ? 'border-das bg-das/10' : o === picked ? 'border-die bg-die/10' : 'border-ink-100 opacity-40 dark:border-ink-800',
            )}
          >
            Es ist {o}.
          </button>
        ))}
      </div>
    </div>
  );
}
