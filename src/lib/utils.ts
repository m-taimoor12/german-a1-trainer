// Small shared helpers.
import type { Word } from '@/types/content';

/** Join class names, skipping falsy values. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

/** Fisher–Yates shuffle (returns a new array). */
export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick `n` random items from a list, excluding one item. */
export function sample<T>(items: readonly T[], n: number, exclude?: T): T[] {
  return shuffle(items.filter((i) => i !== exclude)).slice(0, n);
}

/** "der Bruder", "die Eltern" or just the word. */
export function withArticle(word: Word): string {
  if (word.pluralOnly) return `die ${word.de}`;
  return word.article ? `${word.article} ${word.de}` : word.de;
}

/** Text the speech engine should read for a word. */
export function spokenText(word: Word): string {
  return withArticle(word);
}
