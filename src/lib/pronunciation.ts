// Scores what the speech recogniser heard against the target word or phrase.
// Pure functions so they can be unit-tested without a browser.
import { digitsToWords } from './numbers';

export type Verdict = 'correct' | 'close' | 'wrong';

export interface PronunciationResult {
  verdict: Verdict;
  /** 0–100 */
  score: number;
  /** Best matching transcript the recogniser returned */
  heard: string;
  /** Target words with whether each one was recognised */
  words: { text: string; ok: boolean }[];
  /** Extra hint, e.g. "Say the article too" */
  note?: string;
}

const ARTICLES = new Set(['der', 'die', 'das', 'den', 'dem', 'ein', 'eine']);

/** Lower-case, digits to words, ß→ss, strip punctuation and extra spaces. */
export function normalize(text: string): string {
  return digitsToWords(text.toLowerCase())
    .replace(/ß/g, 'ss')
    .replace(/[.,!?;:"'„“”‚‘’()\-–—…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

/** 0–100 similarity of two normalised strings. */
export function similarity(a: string, b: string): number {
  const max = Math.max(a.length, b.length) || 1;
  return Math.round((1 - levenshtein(a, b) / max) * 100);
}

function stripArticle(text: string): string {
  const [first, ...rest] = text.split(' ');
  return rest.length && ARTICLES.has(first) ? rest.join(' ') : text;
}

/**
 * Compare a target with the recogniser's alternatives and return a verdict.
 * @param target  e.g. "der Bruder" or "Wie geht's?"
 * @param alternatives transcripts from SpeechRecognition (best first)
 */
export function scorePronunciation(target: string, alternatives: string[]): PronunciationResult {
  const want = normalize(target);
  const wantNoArticle = stripArticle(want);
  const hasArticle = wantNoArticle !== want;

  let best = { score: -1, heard: alternatives[0] ?? '', note: undefined as string | undefined };

  for (const alt of alternatives) {
    const got = normalize(alt);
    if (!got) continue;
    let score = similarity(want, got);
    let note: string | undefined;

    // The whole target appears inside a longer transcript ("ja ich sage hallo")
    if (got.includes(want)) score = Math.max(score, 95);

    // Recognisers often drop the article: accept the noun, but remind the learner
    if (hasArticle) {
      const noArt = Math.max(similarity(wantNoArticle, got), similarity(wantNoArticle, stripArticle(got)));
      if (noArt >= 90 && noArt - 5 > score) {
        score = noArt - 5;
        note = 'Great! Remember to say the article too.';
      }
    }

    if (score > best.score) best = { score, heard: alt, note };
  }

  const score = Math.max(0, best.score);
  const heardWords = new Set(normalize(best.heard).split(' '));
  const words = target
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      const n = normalize(w);
      const ok = heardWords.has(n) || [...heardWords].some((h) => h.length > 2 && similarity(h, n) >= 80);
      return { text: w, ok };
    });

  const verdict: Verdict = score >= 85 ? 'correct' : score >= 60 ? 'close' : 'wrong';
  return { verdict, score, heard: best.heard, words, note: verdict === 'wrong' ? undefined : best.note };
}
