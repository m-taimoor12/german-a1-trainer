import { describe, expect, it } from 'vitest';
import { germanNumber, digitsToWords } from '@/lib/numbers';
import { normalize, scorePronunciation, similarity } from '@/lib/pronunciation';
import { newCard, review } from '@/lib/srs';
import { addDays, daysBetween } from '@/lib/dates';
import { levelFromXp, xpForLevel } from '@/lib/xp';
import { units, allWords } from '@/content';
import { everydayTime, officialTime } from '@/lib/time';
import { suffixFromParts } from '@/components/learning/SyllableTrainer';

describe('German numbers', () => {
  it.each([
    [0, 'null'], [1, 'eins'], [7, 'sieben'], [12, 'zwölf'], [16, 'sechzehn'], [17, 'siebzehn'],
    [21, 'einundzwanzig'], [30, 'dreißig'], [46, 'sechsundvierzig'], [99, 'neunundneunzig'],
    [100, 'einhundert'], [101, 'einhunderteins'], [125, 'einhundertfünfundzwanzig'], [1000, 'eintausend'],
  ])('%i → %s', (n, word) => {
    expect(germanNumber(n).word).toBe(word);
  });

  it('puts the ones before the tens', () => {
    expect(germanNumber(21).parts.map((p) => p.role)).toEqual(['one', 'and', 'ten']);
  });

  it('turns digits in transcripts into words', () => {
    expect(digitsToWords('Ich bin 20 Jahre alt')).toBe('Ich bin zwanzig Jahre alt');
  });
});

describe('pronunciation scoring', () => {
  it('normalises punctuation, case, ß and digits', () => {
    expect(normalize('Wie heißen Sie?')).toBe('wie heissen sie');
    expect(normalize('3')).toBe('drei');
  });

  it('accepts an exact match', () => {
    expect(scorePronunciation('Guten Morgen!', ['guten Morgen']).verdict).toBe('correct');
  });

  it('accepts digits for number words', () => {
    expect(scorePronunciation('zwölf', ['12']).verdict).toBe('correct');
  });

  it('accepts a noun said without its article, with a reminder', () => {
    const r = scorePronunciation('der Bruder', ['Bruder']);
    expect(r.verdict).toBe('correct');
    expect(r.note).toMatch(/article/);
  });

  it('uses the best of several alternatives', () => {
    expect(scorePronunciation('Tschüss!', ['tschau', 'Tschüss']).verdict).toBe('correct');
  });

  it('marks something different as wrong', () => {
    expect(scorePronunciation('die Mutter', ['Vater']).verdict).toBe('wrong');
  });

  it('marks a near miss as close', () => {
    const r = scorePronunciation('Ich wohne in Islamabad.', ['ich wohne in Islamabat']);
    expect(['correct', 'close']).toContain(r.verdict);
    expect(similarity('abc', 'abc')).toBe(100);
  });
});

describe('spaced repetition', () => {
  const today = '2026-12-15';

  it('new cards are due tomorrow', () => {
    expect(newCard(today).due).toBe('2026-12-16');
  });

  it('intervals grow with good answers', () => {
    let c = newCard(today);
    c = review(c, 'good', today);
    expect(c.interval).toBe(1);
    c = review(c, 'good', today);
    expect(c.interval).toBe(3);
    c = review(c, 'good', today);
    expect(c.interval).toBeGreaterThan(3);
  });

  it('"again" resets the card to today', () => {
    const c = review(review(newCard(today), 'good', today), 'again', today);
    expect(c.due).toBe(today);
    expect(c.reps).toBe(0);
    expect(c.lapses).toBe(1);
    expect(c.ease).toBeGreaterThanOrEqual(1.3);
  });
});

describe('dates and levels', () => {
  it('counts days to the exam', () => {
    expect(daysBetween('2026-12-15', '2027-01-04')).toBe(20);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('computes levels from XP', () => {
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(xpForLevel(2)).level).toBe(2);
    expect(levelFromXp(xpForLevel(3) - 1).level).toBe(2);
  });
});

describe('content integrity', () => {
  it('has unique word ids', () => {
    const ids = allWords.map((w) => w.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every grammar check has a valid answer', () => {
    for (const u of units) {
      for (const l of u.lessons) {
        if (l.kind !== 'grammar') continue;
        for (const c of l.checks) {
          expect(c.answer).toBeGreaterThanOrEqual(0);
          expect(c.answer).toBeLessThan(c.options.length);
          expect(new Set(c.options).size).toBe(c.options.length);
        }
      }
    }
  });

  it('every noun with an article has a picture or display text', () => {
    for (const w of allWords) {
      expect(Boolean(w.emoji || w.display), w.id).toBe(true);
    }
  });
});

describe('telling the time', () => {
  it.each([
    [9, 0, 'neun'], [9, 15, 'Viertel nach neun'], [9, 30, 'halb zehn'], [9, 45, 'Viertel vor zehn'],
    [9, 25, 'fünf vor halb zehn'], [12, 30, 'halb eins'], [13, 10, 'zehn nach eins'], [23, 50, 'zehn vor zwölf'],
  ])('%i:%i → %s', (h, m, text) => {
    expect(everydayTime(h, m)).toBe(text);
  });

  it('says official times with the 24-hour clock', () => {
    expect(officialTime(21, 20)).toBe('einundzwanzig Uhr zwanzig');
    expect(officialTime(1, 0)).toBe('ein Uhr');
    expect(officialTime(8, 5)).toBe('acht Uhr fünf');
  });
});

describe('syllables and memory hints', () => {
  const letters = (s: string) => s.replace(/[^\p{L}]/gu, '').toLowerCase();

  it('every word has a memory hint', () => {
    const missing = allWords.filter((w) => !w.memory?.trim()).map((w) => w.id);
    expect(missing).toEqual([]);
  });

  it('syllable parts spell the word exactly', () => {
    const broken = allWords
      .filter((w) => w.parts && letters(w.parts.join('')) !== letters(w.de))
      .map((w) => `${w.id}: ${w.parts!.join('·')} ≠ ${w.de}`);
    expect(broken).toEqual([]);
  });

  it('builds the word up from the end', () => {
    const parts = ['Auf', 'Wie', 'der', 'se', 'hen'];
    expect(suffixFromParts('Auf Wiedersehen!', parts, 4)).toBe('hen');
    expect(suffixFromParts('Auf Wiedersehen!', parts, 2)).toBe('dersehen');
    expect(suffixFromParts('Auf Wiedersehen!', parts, 0)).toBe('Auf Wiedersehen');
  });
});

describe('A1 syllabus coverage', () => {
  it('has all 12 units with lessons, words and grammar checks', () => {
    expect(units).toHaveLength(12);
    for (const u of units) {
      expect(u.lessons.length, u.id).toBeGreaterThanOrEqual(4);
      expect(u.lessons.some((l) => l.kind === 'grammar'), u.id).toBe(true);
    }
    expect(allWords.length).toBeGreaterThan(400);
  });

  it('nouns with an article never also say pluralOnly', () => {
    expect(allWords.filter((w) => w.article && w.pluralOnly).map((w) => w.id)).toEqual([]);
  });
});
