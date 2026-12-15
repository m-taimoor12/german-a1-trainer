// Gender colour system: der = blue, die = rose, das = emerald, plural = violet.
// Colour is always paired with the article text, so it never relies on colour alone.
import type { Word } from '@/types/content';

export type GenderKey = 'der' | 'die' | 'das' | 'plural' | 'none';

export function genderOf(word: Word): GenderKey {
  if (word.pluralOnly) return 'plural';
  return word.article ?? 'none';
}

export const genderStyles: Record<GenderKey, { text: string; bg: string; ring: string; bar: string; label: string }> = {
  der: { text: 'text-der', bg: 'bg-der/10', ring: 'ring-der/30', bar: 'bg-der', label: 'masculine' },
  die: { text: 'text-die', bg: 'bg-die/10', ring: 'ring-die/30', bar: 'bg-die', label: 'feminine' },
  das: { text: 'text-das', bg: 'bg-das/10', ring: 'ring-das/30', bar: 'bg-das', label: 'neuter' },
  plural: { text: 'text-plural', bg: 'bg-plural/10', ring: 'ring-plural/30', bar: 'bg-plural', label: 'plural' },
  none: { text: 'text-ink-500', bg: 'bg-ink-100 dark:bg-ink-800', ring: 'ring-ink-200', bar: 'bg-gold-500', label: '' },
};
