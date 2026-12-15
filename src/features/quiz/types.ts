// Question model shared by lesson practice, the daily quiz, unit tests, topics and the exam.
import type { Word } from '@/types/content';

interface Base {
  /** Stable id (e.g. "u4-kaffee:recall"), used to avoid repeats between attempts */
  id: string;
  instruction: string;
  /** Main prompt; supports **bold** and *accent* */
  prompt?: string;
  promptLang?: 'de' | 'en';
  hint?: string;
  /** German text the learner can listen to */
  audio?: string;
  autoPlay?: boolean;
  /** Hide the prompt text so the learner must listen */
  listenOnly?: boolean;
  /** Limit how often the audio can be played (exam listening) */
  maxPlays?: number;
  /** Two-person dialogue: lines played one after another with different voices */
  script?: { text: string; pitch?: number }[];
  word?: Word;
  explanation?: string;
  /** Optional longer text shown above the question (reading tasks) */
  passage?: string;
  passageTitle?: string;
}

export interface ChoiceQuestion extends Base {
  type: 'choice';
  options: string[];
  answer: number;
  optionsLang: 'de' | 'en';
  /** Big article buttons (der / die / das) */
  articleButtons?: boolean;
}

export interface TypeQuestion extends Base {
  type: 'type';
  answer: string;
  /** Other accepted answers */
  accept?: string[];
  placeholder?: string;
}

export interface OrderQuestion extends Base {
  type: 'order';
  /** Words in the correct order */
  answer: string[];
}

export interface MatchQuestion extends Base {
  type: 'match';
  pairs: { de: string; en: string }[];
}

export interface TrueFalseQuestion extends Base {
  type: 'truefalse';
  statement: string;
  answer: boolean;
}

export type Question = ChoiceQuestion | TypeQuestion | OrderQuestion | MatchQuestion | TrueFalseQuestion;

/** What happened when the learner answered one question. */
export interface AnswerRecord {
  question: Question;
  correct: boolean;
  /** The learner's answer, as text for the review list */
  given: string;
  /** The right answer, as text */
  expected: string;
  /** Extra feedback, e.g. "Small typo" or "Article missing" */
  note?: string;
}
