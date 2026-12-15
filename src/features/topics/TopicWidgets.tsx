import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { germanNumber } from '@/lib/numbers';
import { speak, stopSpeaking } from '@/lib/speech';
import { useSettings } from '@/store/settings';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { cn } from '@/lib/utils';

/** Speaks a list of texts one after another, highlighting the current one. */
function useSequence() {
  const rate = useSettings((s) => s.rate);
  const voiceURI = useSettings((s) => s.voiceURI);
  const [current, setCurrent] = useState<number | null>(null);
  const stopped = useRef(true);

  useEffect(() => () => {
    stopped.current = true;
    stopSpeaking();
  }, []);

  const play = (texts: string[], gap = 350) => {
    stopped.current = false;
    const step = (i: number) => {
      if (stopped.current || i >= texts.length) {
        setCurrent(null);
        stopped.current = true;
        return;
      }
      setCurrent(i);
      speak(texts[i], { rate, voiceURI, onEnd: () => setTimeout(() => step(i + 1), gap) });
    };
    step(0);
  };
  const stop = () => {
    stopped.current = true;
    stopSpeaking();
    setCurrent(null);
  };
  return { current, running: current !== null, play, stop };
}

/* ---------------- Count along ---------------- */

const RANGES: { label: string; nums: number[] }[] = [
  { label: '0–12', nums: Array.from({ length: 13 }, (_, i) => i) },
  { label: '13–20', nums: Array.from({ length: 8 }, (_, i) => i + 13) },
  { label: '10–100 (tens)', nums: Array.from({ length: 10 }, (_, i) => (i + 1) * 10) },
  { label: '21–30', nums: Array.from({ length: 10 }, (_, i) => i + 21) },
];

/** Plays a range of numbers aloud while highlighting each one: count along! */
export function CountAlong() {
  const [range, setRange] = useState(0);
  const seq = useSequence();
  const nums = RANGES[range].nums;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose numbers">
        {RANGES.map((r, i) => (
          <button
            key={r.label}
            type="button"
            onClick={() => { seq.stop(); setRange(i); }}
            aria-pressed={range === i}
            className={cn('rounded-full px-3.5 py-1.5 text-sm font-semibold', range === i ? 'bg-ink-900 text-paper dark:bg-paper dark:text-ink-900' : 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300')}
          >
            {r.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {nums.map((n, i) => (
          <button
            key={n}
            type="button"
            onClick={() => speak(germanNumber(n).word)}
            className={cn(
              'rounded-xl px-2 py-2.5 text-center transition',
              seq.current === i ? 'scale-105 bg-gold-500 text-ink-950 shadow-md' : 'bg-ink-50 hover:bg-ink-100 dark:bg-ink-800 dark:hover:bg-ink-700',
            )}
          >
            <span className="block font-display text-xl font-semibold tabular-nums">{n}</span>
            <span lang="de" className="block truncate text-[0.7rem] font-medium opacity-75">{germanNumber(n).word}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => (seq.running ? seq.stop() : seq.play(nums.map((n) => germanNumber(n).word)))}
        className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink-900 px-4 font-semibold text-paper dark:bg-paper dark:text-ink-900"
      >
        {seq.running ? <><Square size={14} fill="currentColor" /> Stop</> : <><Play size={14} fill="currentColor" /> Count along</>}
      </button>
      <p className="text-xs text-ink-400">Say each number together with the voice. Repeat until you don't need to look.</p>
    </div>
  );
}

/* ---------------- Week ---------------- */

const DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

/** The week with today highlighted, plus "heute / morgen / gestern" sentences. */
export function WeekWidget() {
  const seq = useSequence();
  const todayIdx = (new Date().getDay() + 6) % 7; // Monday = 0
  const today = DAYS[todayIdx];
  const tomorrow = DAYS[(todayIdx + 1) % 7];
  const yesterday = DAYS[(todayIdx + 6) % 7];
  const sentences = [`Heute ist ${today}.`, `Morgen ist ${tomorrow}.`, `Gestern war ${yesterday}.`];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-1.5">
        {DAYS.map((d, i) => (
          <button
            key={d}
            type="button"
            onClick={() => speak(d)}
            aria-label={d}
            className={cn(
              'flex flex-col items-center rounded-xl py-2.5 transition',
              seq.current === i ? 'bg-gold-500 text-ink-950' : i === todayIdx ? 'bg-ink-900 text-paper dark:bg-paper dark:text-ink-900' : i >= 5 ? 'bg-das/10 text-das' : 'bg-ink-50 dark:bg-ink-800',
            )}
          >
            <span className="font-display text-lg font-semibold">{d.slice(0, 2)}</span>
            <span className="hidden text-[0.62rem] font-medium sm:block">{d}</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-ink-400">Dark = today · green = weekend (das Wochenende)</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => (seq.running ? seq.stop() : seq.play(DAYS, 250))} className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink-900 px-4 text-sm font-semibold text-paper dark:bg-paper dark:text-ink-900">
          {seq.running ? <><Square size={13} fill="currentColor" /> Stop</> : <><Play size={13} fill="currentColor" /> Say the week</>}
        </button>
      </div>
      <ul className="space-y-1.5">
        {sentences.map((s) => (
          <li key={s} className="flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-2 dark:bg-ink-800/60">
            <span lang="de" className="flex-1 font-medium">{s}</span>
            <SpeakButton text={s} size="sm" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Months & seasons ---------------- */

const SEASONS = [
  { name: 'Winter', emoji: '❄️', months: ['Dezember', 'Januar', 'Februar'], cls: 'bg-der/8 text-der', line: 'Im Winter ist es kalt.' },
  { name: 'Frühling', emoji: '🌷', months: ['März', 'April', 'Mai'], cls: 'bg-das/8 text-das', line: 'Im Frühling ist es warm.' },
  { name: 'Sommer', emoji: '☀️', months: ['Juni', 'Juli', 'August'], cls: 'bg-gold-500/12 text-gold-600', line: 'Im Sommer ist es heiß.' },
  { name: 'Herbst', emoji: '🍂', months: ['September', 'Oktober', 'November'], cls: 'bg-die/8 text-die', line: 'Im Herbst regnet es oft.' },
];

export function MonthsSeasons() {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {SEASONS.map((s) => (
        <div key={s.name} className={cn('rounded-2xl p-3.5', s.cls)}>
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => speak(`der ${s.name}`)} className="font-display text-xl font-semibold">
              {s.emoji} der {s.name}
            </button>
            <SpeakButton text={s.line} size="sm" />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {s.months.map((m) => (
              <button key={m} type="button" onClick={() => speak(`im ${m}`)} className="rounded-lg bg-white px-2.5 py-1 text-sm font-semibold text-ink-800 shadow-sm dark:bg-ink-900 dark:text-ink-100">
                {m}
              </button>
            ))}
          </div>
          <p lang="de" className="mt-2 text-sm text-ink-600 dark:text-ink-200">{s.line}</p>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Weather ---------------- */

const WEATHER = [
  { emoji: '☀️', de: 'Es ist sonnig.', en: 'It\'s sunny.' },
  { emoji: '🌧️', de: 'Es regnet.', en: 'It\'s raining.' },
  { emoji: '🌨️', de: 'Es schneit.', en: 'It\'s snowing.' },
  { emoji: '☁️', de: 'Es ist bewölkt.', en: 'It\'s cloudy.' },
  { emoji: '💨', de: 'Es ist windig.', en: 'It\'s windy.' },
  { emoji: '⛈️', de: 'Es gibt ein Gewitter.', en: 'There\'s a thunderstorm.' },
];

function tempWord(t: number): { de: string; en: string } {
  if (t < 0) return { de: 'Es ist sehr kalt.', en: 'It\'s very cold.' };
  if (t < 12) return { de: 'Es ist kalt.', en: 'It\'s cold.' };
  if (t < 20) return { de: 'Es ist kühl.', en: 'It\'s cool.' };
  if (t < 29) return { de: 'Es ist warm.', en: 'It\'s warm.' };
  return { de: 'Es ist heiß.', en: 'It\'s hot.' };
}

/** Build a weather report: pick the sky and the temperature, hear the sentence. */
export function WeatherBoard() {
  const [w, setW] = useState(0);
  const [t, setT] = useState(22);
  const tw = tempWord(t);
  const degrees = t < 0 ? `minus ${germanNumber(-t).word}` : germanNumber(t).word;
  const report = `${WEATHER[w].de} Es sind ${degrees} Grad. ${tw.de}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {WEATHER.map((x, i) => (
          <button
            key={x.de}
            type="button"
            onClick={() => { setW(i); speak(x.de); }}
            aria-pressed={w === i}
            className={cn('rounded-2xl py-3 text-3xl transition', w === i ? 'bg-gold-500/20 ring-2 ring-gold-500' : 'bg-ink-50 hover:bg-ink-100 dark:bg-ink-800')}
            aria-label={x.en}
          >
            {x.emoji}
          </button>
        ))}
      </div>
      <label className="block">
        <span className="mb-1 flex justify-between text-sm font-semibold">Temperature <span className="tabular-nums">{t} °C</span></span>
        <input type="range" min={-10} max={38} value={t} onChange={(e) => setT(Number(e.target.value))} className="w-full accent-gold-500" />
      </label>
      <div className="flex items-start gap-3 rounded-2xl bg-ink-900 p-4 text-paper dark:bg-ink-800">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">Wetterbericht</p>
          <p lang="de" className="mt-1 font-display text-lg font-semibold">{report}</p>
          <p className="mt-1 text-sm text-ink-200">{WEATHER[w].en} It's {t} degrees. {tw.en}</p>
        </div>
        <SpeakButton text={report} size="sm" />
      </div>
    </div>
  );
}

/* ---------------- Colours ---------------- */

const COLOURS = [
  { de: 'rot', hex: '#dc2626', ex: 'Die Tomate ist rot.' },
  { de: 'blau', hex: '#2563eb', ex: 'Der Himmel ist blau.' },
  { de: 'grün', hex: '#16a34a', ex: 'Das Gras ist grün.' },
  { de: 'gelb', hex: '#facc15', ex: 'Die Banane ist gelb.' },
  { de: 'schwarz', hex: '#111827', ex: 'Die Nacht ist schwarz.' },
  { de: 'weiß', hex: '#f9fafb', ex: 'Der Schnee ist weiß.' },
  { de: 'braun', hex: '#92400e', ex: 'Der Tisch ist braun.' },
  { de: 'grau', hex: '#9ca3af', ex: 'Die Wolke ist grau.' },
  { de: 'orange', hex: '#f97316', ex: 'Die Orange ist orange.' },
  { de: 'rosa', hex: '#f9a8d4', ex: 'Das Kleid ist rosa.' },
];

export function ColourSwatches() {
  const [sel, setSel] = useState(0);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-5 gap-2">
        {COLOURS.map((c, i) => (
          <button
            key={c.de}
            type="button"
            onClick={() => { setSel(i); speak(c.de); }}
            className={cn('flex flex-col items-center gap-1.5 rounded-2xl p-2 transition', sel === i ? 'bg-ink-100 dark:bg-ink-800' : 'hover:bg-ink-50 dark:hover:bg-ink-800/50')}
            aria-label={c.de}
          >
            <span className="h-10 w-10 rounded-full shadow-inner ring-1 ring-ink-200 dark:ring-ink-700" style={{ background: c.hex }} />
            <span lang="de" className="text-xs font-semibold">{c.de}</span>
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-2.5 dark:bg-ink-800/60">
        <span className="h-6 w-6 shrink-0 rounded-full ring-1 ring-ink-200" style={{ background: COLOURS[sel].hex }} />
        <span lang="de" className="flex-1 font-medium">{COLOURS[sel].ex}</span>
        <SpeakButton text={COLOURS[sel].ex} size="sm" />
      </div>
    </div>
  );
}
