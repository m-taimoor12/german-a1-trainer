import { describe, expect, it } from 'vitest';
import { germanNumber, digitsToWords } from '@/lib/numbers';
import { normalize, scorePronunciation, similarity } from '@/lib/pronunciation';
import { newCard, review } from '@/lib/srs';
import { addDays, daysBetween } from '@/lib/dates';
import { levelFromXp, xpForLevel } from '@/lib/xp';
import { units, allWords } from '@/content';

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
