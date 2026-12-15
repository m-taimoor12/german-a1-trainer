// Builds quiz questions from words and grammar checks.
// The same engine powers lesson practice, the daily quiz, unit tests and topic practice.
import type { CheckQuestion, Word } from '@/types/content';
import { allWords } from '@/content';
import { ttsSupported } from '@/lib/speech';
import { sample, shuffle, spokenText, withArticle } from '@/lib/utils';
import type { ChoiceQuestion, Question } from './types';

export type WordKind =
  | 'meaning' // German → choose English
  | 'recall' // English + picture → choose German
  | 'listen' // hear → choose German
  | 'article' // der / die / das
  | 'plural' // choose the plural form
  | 'type' // English + picture → type German
  | 'dictation' // hear → type German
  | 'order' // put the words of a sentence in order
  | 'truefalse'; // does this translation match?

export const ALL_KINDS: WordKind[] = ['meaning', 'recall', 'listen', 'article', 'plural', 'type', 'dictation', 'order', 'truefalse'];
const LISTENING: WordKind[] = ['listen', 'dictation'];

/* ---------------- helpers ---------------- */

function mcq(correct: string, wrong: string[]): { options: string[]; answer: number } {
  const options = shuffle([correct, ...wrong]);
  return { options, answer: options.indexOf(correct) };
}

/** Wrong answers of the same kind first (phrases with phrases, nouns with nouns). */
function distractors(word: Word, pool: Word[], key: (w: Word) => string, n = 3): string[] {
  const correct = key(word);
  const seen = new Set([correct]);
  const out: string[] = [];
  for (const w of [...shuffle(pool.filter((p) => p.kind === word.kind)), ...shuffle(pool.filter((p) => p.kind !== word.kind))]) {
    const v = key(w);
    if (!seen.has(v)) {
      seen.add(v);
      out.push(v);
    }
    if (out.length === n) break;
  }
  return out;
}

/** A sentence to put in order: the phrase itself or the word's example. */
export function sentenceFor(word: Word): string | null {
  const candidates = [word.kind === 'phrase' ? word.de : null, word.example?.de ?? null];
  for (const c of candidates) {
    if (!c || c.includes('…') || c.includes('–')) continue;
    const n = c.split(/\s+/).length;
    if (n >= 3 && n <= 9) return c;
  }
  return null;
}

/** Plausible but wrong plural forms, e.g. Tisch → Tischen, Tischs, Tische(r). */
function fakePlurals(word: Word): string[] {
  const real = word.plural!.replace(/^die /, '');
  const base = word.de;
  const umlaut = base.replace(/a(?!.*a)/, 'ä').replace(/o(?!.*o)/, 'ö').replace(/u(?!.*u)/, 'ü');
  const candidates = [base + 'e', base + 'en', base + 'n', base + 's', base + 'er', umlaut + 'e', umlaut + 'er', base];
  return shuffle([...new Set(candidates)].filter((c) => c !== real && c !== real.replace(/-/g, ''))).slice(0, 3).map((c) => `die ${c}`);
}

/* ---------------- word questions ---------------- */

export function canAsk(kind: WordKind, word: Word): boolean {
  switch (kind) {
    case 'article':
      return word.kind === 'noun' && Boolean(word.article);
    case 'plural':
      return word.kind === 'noun' && Boolean(word.article) && Boolean(word.plural) && word.plural !== '-';
    case 'order':
      return sentenceFor(word) !== null;
    case 'listen':
    case 'dictation':
      return ttsSupported;
    case 'type':
      return withArticle(word).length <= 32;
    default:
      return true;
  }
}

export function wordQuestion(kind: WordKind, word: Word, pool: Word[] = allWords): Question {
  const id = `${word.id}:${kind}`;
  const german = withArticle(word);
  switch (kind) {
    case 'meaning':
      return { id, type: 'choice', instruction: 'What does this mean?', prompt: german, promptLang: 'de', audio: spokenText(word), autoPlay: true, word, optionsLang: 'en', ...mcq(word.en, distractors(word, pool, (w) => w.en)) };
    case 'recall':
      return { id, type: 'choice', instruction: 'How do you say this in German?', prompt: word.en, promptLang: 'en', word, optionsLang: 'de', ...mcq(german, distractors(word, pool, withArticle)) };
    case 'listen':
      return { id, type: 'choice', instruction: 'Listen and choose what you hear', audio: spokenText(word), autoPlay: true, listenOnly: true, word, optionsLang: 'de', ...mcq(german, distractors(word, pool, withArticle)) };
    case 'article': {
      const options = ['der', 'die', 'das'];
      return { id, type: 'choice', instruction: 'Choose the right article', prompt: `___ ${word.de}`, promptLang: 'de', hint: word.en, word, optionsLang: 'de', articleButtons: true, options, answer: options.indexOf(word.article!), explanation: word.memory ?? `${word.article} ${word.de}` };
    }
    case 'plural': {
      const correct = word.plural!.startsWith('die ') ? word.plural! : `die ${word.plural}`;
      return { id, type: 'choice', instruction: 'Choose the plural', prompt: `${word.article} ${word.de}`, promptLang: 'de', hint: word.en, word, optionsLang: 'de', ...mcq(correct, fakePlurals(word)), explanation: `${word.article} ${word.de} → ${correct}` };
    }
    case 'type':
      return { id, type: 'type', instruction: word.article || word.pluralOnly ? 'Type the German word with its article' : 'Type it in German', prompt: word.en, promptLang: 'en', word, answer: german, placeholder: word.article ? 'der / die / das …' : 'Type in German…', explanation: word.memory };
    case 'dictation':
      return { id, type: 'type', instruction: 'Listen and write what you hear', audio: spokenText(word), autoPlay: true, listenOnly: true, word, answer: german, placeholder: 'Write what you hear…' };
    case 'order': {
      const sentence = sentenceFor(word)!;
      const isPhrase = sentence === word.de;
      return { id, type: 'order', instruction: 'Put the words in the right order', prompt: isPhrase ? word.en : word.example!.en, promptLang: 'en', word, answer: sentence.split(/\s+/), audio: sentence };
    }
    case 'truefalse': {
      const right = Math.random() < 0.5;
      const other = sample(pool.filter((w) => w.en !== word.en), 1)[0] ?? word;
      const shown = right ? word.en : other.en;
      return { id, type: 'truefalse', instruction: 'Is this translation right?', statement: `${german} = ${shown}`, word, audio: spokenText(word), answer: right || shown === word.en, explanation: `${german} = ${word.en}` };
    }
  }
}

/** "Match the pairs" with 4 words. */
export function matchQuestion(words: Word[], idSuffix: string): Question | null {
  const picked: Word[] = [];
  const seenDe = new Set<string>();
  const seenEn = new Set<string>();
  for (const w of shuffle(words)) {
    const de = withArticle(w);
    if (seenDe.has(de) || seenEn.has(w.en) || de.length > 26) continue;
    seenDe.add(de);
    seenEn.add(w.en);
    picked.push(w);
    if (picked.length === 4) break;
  }
  if (picked.length < 4) return null;
  return { id: `match:${idSuffix}`, type: 'match', instruction: 'Match the German with the English', pairs: picked.map((w) => ({ de: withArticle(w), en: w.en })) };
}

/* ---------------- grammar checks ---------------- */

export function checkToQuestion(c: CheckQuestion, id: string): ChoiceQuestion {
  const correct = c.options[c.answer];
  const options = c.options.length > 2 ? shuffle(c.options) : c.options;
  return { id, type: 'choice', instruction: 'Choose the correct answer', prompt: c.prompt, promptLang: 'de', hint: c.hint, optionsLang: 'de', options, answer: options.indexOf(correct), explanation: c.explanation };
}

/* ---------------- mixed quizzes ---------------- */

export interface BuildOptions {
  words: Word[];
  checks?: { check: CheckQuestion; id: string }[];
  count: number;
  /** Share of grammar questions (0–1) when checks are given */
  grammarShare?: number;
  kinds?: WordKind[];
  /** Question ids to avoid (e.g. from a failed attempt) when enough others exist */
  excludeIds?: string[];
  /** Add one "match the pairs" question */
  withMatch?: boolean;
  /** Distractor pool */
  pool?: Word[];
}

export function buildQuiz({ words, checks = [], count, grammarShare = 0.3, kinds = ALL_KINDS, excludeIds = [], withMatch = false, pool = allWords }: BuildOptions): Question[] {
  const avoid = new Set(excludeIds);
  const prefer = <T extends { id: string }>(items: T[]) => [...shuffle(items.filter((i) => !avoid.has(i.id))), ...shuffle(items.filter((i) => avoid.has(i.id)))];
  const usableKinds = kinds.filter((k) => !LISTENING.includes(k) || ttsSupported);

  const qs: Question[] = [];
  const nGrammar = checks.length ? Math.min(checks.length, Math.round(count * grammarShare)) : 0;
  for (const c of prefer(checks).slice(0, nGrammar)) qs.push(checkToQuestion(c.check, c.id));

  if (withMatch && words.length >= 4) {
    const m = matchQuestion(words, `${count}-${words[0].id}`);
    if (m) qs.push(m);
  }

  // One question per word, with a varied mix of kinds
  const candidates: Question[] = [];
  for (const word of shuffle(words)) {
    const options = shuffle(usableKinds.filter((k) => canAsk(k, word)));
    const fresh = options.find((k) => !avoid.has(`${word.id}:${k}`));
    const kind = fresh ?? options[0];
    if (kind) candidates.push(wordQuestion(kind, word, pool));
  }
  const need = count - qs.length;
  // Keep the variety high: take at most ~35% of any one kind
  const perKindMax = Math.max(2, Math.ceil(need * 0.35));
  const used: Record<string, number> = {};
  const kindOf = (q: Question) => q.id.split(':')[1];
  for (const q of prefer(candidates)) {
    if (qs.length >= count) break;
    const k = kindOf(q);
    if ((used[k] ?? 0) >= perKindMax) continue;
    used[k] = (used[k] ?? 0) + 1;
    qs.push(q);
  }
  // Fill up if the limits left gaps
  for (const q of candidates) {
    if (qs.length >= count) break;
    if (!qs.includes(q)) qs.push(q);
  }
  return shuffle(qs);
}
