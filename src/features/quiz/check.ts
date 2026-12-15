// Checks typed answers fairly: ignores case, punctuation and umlaut spelling (ae = ä),
// forgives one small typo, and explains a missing or wrong article.
import { levenshtein } from '@/lib/pronunciation';

const ARTICLES = ['der', 'die', 'das'];

/** Lower-case, ß→ss, ä→ae …, no punctuation, single spaces. */
export function normalizeTyped(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/[.,!?;:"'„“”‚‘’()…–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface TypedResult {
  correct: boolean;
  note?: string;
}

export function checkTyped(given: string, expected: string, accept: string[] = []): TypedResult {
  const g = normalizeTyped(given);
  if (!g) return { correct: false, note: 'No answer.' };
  const targets = [expected, ...accept].map(normalizeTyped);
  if (targets.includes(g)) return { correct: true };

  const want = targets[0];
  const [wantFirst, ...wantRest] = want.split(' ');
  const [gotFirst, ...gotRest] = g.split(' ');

  // Noun with an article
  if (ARTICLES.includes(wantFirst) && wantRest.length) {
    const noun = wantRest.join(' ');
    if (g === noun) return { correct: false, note: `Article missing: ${expected}` };
    if (ARTICLES.includes(gotFirst) && gotRest.join(' ') === noun) {
      return { correct: false, note: `Wrong article: it's "${wantFirst}"` };
    }
  }

  // One small typo in a longer answer still counts (the article doesn't count toward the length,
  // and the article itself must be right)
  const dist = levenshtein(g, want);
  const core = ARTICLES.includes(wantFirst) && wantRest.length ? wantRest.join(' ') : want;
  if (ARTICLES.includes(wantFirst) && gotFirst !== wantFirst) return { correct: false };
  if (core.length >= 6 && dist === 1) return { correct: true, note: `Small typo. Correct spelling: ${expected}` };
  if (core.length >= 14 && dist === 2) return { correct: true, note: `Small typos. Correct spelling: ${expected}` };
  return { correct: false };
}
