// German number words, used by the number explorer and to understand
// speech-recognition results that come back as digits ("21" -> "einundzwanzig").

const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun',
  'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

export interface NumberParts {
  word: string;
  /** Pieces in spoken order, e.g. ["ein", "und", "zwanzig"] */
  parts: { text: string; role: 'one' | 'and' | 'ten' | 'hundred' | 'thousand' | 'whole' }[];
}

/** 0–9999 as a German word, with the pieces used to build it. */
export function germanNumber(n: number): NumberParts {
  if (!Number.isInteger(n) || n < 0 || n > 9999) throw new RangeError('0–9999 only');
  const parts: NumberParts['parts'] = [];

  const thousands = Math.floor(n / 1000);
  const hundreds = Math.floor((n % 1000) / 100);
  const rest = n % 100;

  if (thousands) parts.push({ text: `${thousands === 1 ? 'ein' : ONES[thousands]}tausend`, role: 'thousand' });
  if (hundreds) parts.push({ text: `${hundreds === 1 ? 'ein' : ONES[hundreds]}hundert`, role: 'hundred' });

  if (rest > 0 || n === 0) {
    if (rest < 20) {
      parts.push({ text: ONES[rest], role: rest < 10 ? 'one' : 'whole' });
    } else {
      const one = rest % 10;
      const ten = Math.floor(rest / 10);
      if (one) {
        // 21 = "ein-und-zwanzig": the one comes FIRST
        parts.push({ text: one === 1 ? 'ein' : ONES[one], role: 'one' });
        parts.push({ text: 'und', role: 'and' });
      }
      parts.push({ text: TENS[ten], role: 'ten' });
    }
  }

  return { word: parts.map((p) => p.text).join(''), parts };
}

/** Replace digit groups in a transcript with German words. */
export function digitsToWords(text: string): string {
  return text.replace(/\d+/g, (m) => {
    const n = Number(m);
    return n <= 9999 ? germanNumber(n).word : m;
  });
}
