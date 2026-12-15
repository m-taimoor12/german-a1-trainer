// Builds practice questions for a lesson from its words (or grammar checks).
import type { CheckQuestion, Lesson, Unit, Word } from '@/types/content';
import { unitWords, allWords } from '@/content';
import { sample, shuffle, spokenText, withArticle } from '@/lib/utils';
import { ttsSupported } from '@/lib/speech';

export type QuestionKind = 'meaning' | 'recall' | 'listen' | 'article' | 'check';

export interface Question {
  id: string;
  kind: QuestionKind;
  /** Instruction line, e.g. "What does this mean?" */
  instruction: string;
  /** Main prompt text (German or English, depends on kind) */
  prompt?: string;
  hint?: string;
  /** Text to speak for this question */
  audio?: string;
  word?: Word;
  options: string[];
  answer: number;
  explanation?: string;
  /** Options are German (affects lang attribute) */
  germanOptions: boolean;
}

const MAX_WORD_QUESTIONS = 10;
const MAX_ARTICLE_QUESTIONS = 3;

/** Same-kind words make better wrong answers (phrases with phrases, nouns with nouns). */
function distractors(word: Word, pool: Word[], key: (w: Word) => string, n = 3): string[] {
  const correct = key(word);
  const seen = new Set([correct]);
  const sameKind = shuffle(pool.filter((w) => w.kind === word.kind));
  const others = shuffle(pool.filter((w) => w.kind !== word.kind));
  const out: string[] = [];
  for (const w of [...sameKind, ...others]) {
    const v = key(w);
    if (!seen.has(v)) {
      seen.add(v);
      out.push(v);
    }
    if (out.length === n) break;
  }
  return out;
}

function mcq(correct: string, wrong: string[]): { options: string[]; answer: number } {
  const options = shuffle([correct, ...wrong]);
  return { options, answer: options.indexOf(correct) };
}

export function buildWordQuestions(words: Word[], unit: Unit): Question[] {
  const pool = unitWords(unit).length >= 8 ? unitWords(unit) : allWords;
  const picked = words.length > MAX_WORD_QUESTIONS ? sample(words, MAX_WORD_QUESTIONS) : shuffle(words);
  const kinds: QuestionKind[] = ttsSupported ? ['meaning', 'recall', 'listen'] : ['meaning', 'recall'];

  const qs: Question[] = picked.map((word, i) => {
    const kind = kinds[i % kinds.length];
    if (kind === 'meaning') {
      return {
        id: `${word.id}-meaning`,
        kind,
        instruction: 'What does this mean?',
        prompt: withArticle(word),
        audio: spokenText(word),
        word,
        germanOptions: false,
        ...mcq(word.en, distractors(word, pool, (w) => w.en)),
      };
    }
    if (kind === 'recall') {
      return {
        id: `${word.id}-recall`,
        kind,
        instruction: 'How do you say this in German?',
        prompt: word.en,
        word,
        germanOptions: true,
        ...mcq(withArticle(word), distractors(word, pool, withArticle)),
      };
    }
    return {
      id: `${word.id}-listen`,
      kind: 'listen',
      instruction: 'Listen and choose what you hear',
      audio: spokenText(word),
      word,
      germanOptions: true,
      ...mcq(withArticle(word), distractors(word, pool, withArticle)),
    };
  });

  // der / die / das questions for singular nouns
  const nouns = shuffle(words.filter((w) => w.kind === 'noun' && w.article)).slice(0, MAX_ARTICLE_QUESTIONS);
  for (const word of nouns) {
    const options = ['der', 'die', 'das'];
    qs.push({
      id: `${word.id}-article`,
      kind: 'article',
      instruction: 'Choose the right article',
      prompt: word.de,
      hint: word.en,
      word,
      germanOptions: true,
      options,
      answer: options.indexOf(word.article!),
      explanation: `${word.article} ${word.de}`,
    });
  }

  return shuffle(qs);
}

export function buildCheckQuestions(checks: CheckQuestion[]): Question[] {
  return checks.map((c, i) => {
    const correct = c.options[c.answer];
    const options = c.options.length > 2 ? shuffle(c.options) : c.options;
    return {
      id: `check-${i}`,
      kind: 'check',
      instruction: 'Choose the correct answer',
      prompt: c.prompt,
      hint: c.hint,
      germanOptions: true,
      options,
      answer: options.indexOf(correct),
      explanation: c.explanation,
      audio: undefined,
    };
  });
}

export function buildQuestions(lesson: Lesson, unit: Unit): Question[] {
  return lesson.kind === 'grammar' ? buildCheckQuestions(lesson.checks) : buildWordQuestions(lesson.words, unit);
}
