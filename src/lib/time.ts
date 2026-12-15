// Telling the time in German: official (24h, "neun Uhr zwanzig") and
// everyday speech ("zwanzig nach neun", "halb zehn").
import { germanNumber } from './numbers';

const word = (n: number) => germanNumber(n).word;

/** 12-hour clock hour word for everyday speech (1 → "eins", 13 → "eins", 0 → "zwölf"). */
function hour12(h: number): string {
  const x = h % 12 === 0 ? 12 : h % 12;
  return word(x);
}

/** Official time: 21:20 → "einundzwanzig Uhr zwanzig", 1:00 → "ein Uhr". */
export function officialTime(h: number, m: number): string {
  const hw = h === 1 ? 'ein' : word(h);
  return m === 0 ? `${hw} Uhr` : `${hw} Uhr ${word(m)}`;
}

/** Everyday time, in 5-minute steps: 9:20 → "zwanzig nach neun", 9:30 → "halb zehn". */
export function everydayTime(h: number, m: number): string {
  const next = hour12(h + 1);
  const cur = hour12(h);
  switch (Math.round(m / 5) * 5) {
    case 0: return cur;
    case 5: return `fünf nach ${cur}`;
    case 10: return `zehn nach ${cur}`;
    case 15: return `Viertel nach ${cur}`;
    case 20: return `zwanzig nach ${cur}`;
    case 25: return `fünf vor halb ${next}`;
    case 30: return `halb ${next}`;
    case 35: return `fünf nach halb ${next}`;
    case 40: return `zwanzig vor ${next}`;
    case 45: return `Viertel vor ${next}`;
    case 50: return `zehn vor ${next}`;
    case 55: return `fünf vor ${next}`;
    default: return next; // 60 → next hour
  }
}
