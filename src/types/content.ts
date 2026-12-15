// Content model for units, lessons, words and grammar.
// All learning content lives in src/content and follows these types.

export type Article = 'der' | 'die' | 'das';

export type WordKind = 'noun' | 'verb' | 'adjective' | 'phrase' | 'number' | 'other';

export interface Example {
  de: string;
  en: string;
}

export interface Word {
  /** Unique id, e.g. "u1-hallo" */
  id: string;
  /** German word or phrase WITHOUT the article */
  de: string;
  /** Grammatical gender for singular nouns */
  article?: Article;
  /** Plural form for nouns, e.g. "die Brüder" (use "-" when there is none) */
  plural?: string;
  /** True for nouns that only exist in the plural (die Eltern) */
  pluralOnly?: boolean;
  en: string;
  /** Picture shown on the card (emoji) */
  emoji?: string;
  /** Big text shown instead of an emoji (numbers, letters) */
  display?: string;
  kind: WordKind;
  example?: Example;
  /** Short tip, e.g. a pronunciation hint */
  tip?: string;
  /**
   * Syllables for long words, e.g. ["Ent", "schul", "di", "gung"].
   * Joined together (ignoring spaces and punctuation) they must spell `de`.
   */
  parts?: string[];
  /** Memory hint (mnemonic) that makes the word stick */
  memory?: string;
}

/** A single multiple-choice check question used in grammar lessons */
export interface CheckQuestion {
  prompt: string;
  /** Optional English hint under the prompt */
  hint?: string;
  options: string[];
  /** Index of the correct option */
  answer: number;
  explanation?: string;
}

export type GrammarWidget = 'alphabet' | 'number-explorer' | 'family-tree' | 'possessives' | 'clock';

export type GrammarBlock =
  | { type: 'text'; title?: string; body: string }
  | { type: 'rule'; body: string }
  | {
      type: 'table';
      title?: string;
      headers: string[];
      rows: string[][];
      /** Column index whose cells are spoken when tapped */
      speakColumn?: number;
      /** Column index rendered in bold accent colour */
      accentColumn?: number;
    }
  | { type: 'examples'; title?: string; items: Example[] }
  | { type: 'widget'; widget: GrammarWidget; title?: string; caption?: string }
  | { type: 'tip'; body: string };

export interface VocabLesson {
  id: string;
  kind: 'vocab' | 'phrases';
  title: string;
  subtitle: string;
  words: Word[];
}

export interface GrammarLesson {
  id: string;
  kind: 'grammar';
  title: string;
  subtitle: string;
  blocks: GrammarBlock[];
  checks: CheckQuestion[];
}

export type Lesson = VocabLesson | GrammarLesson;

export interface Unit {
  id: string;
  number: number;
  /** German title, e.g. "Hallo!" */
  title: string;
  titleEn: string;
  emoji: string;
  description: string;
  goals: string[];
  lessons: Lesson[];
}

/** Units that are planned but not written yet (shown as "coming soon") */
export interface UpcomingUnit {
  number: number;
  title: string;
  titleEn: string;
  emoji: string;
}
