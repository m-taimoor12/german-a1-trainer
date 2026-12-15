import type { Word } from '@/types/content';
import { cn } from '@/lib/utils';
import { genderOf, genderStyles } from './gender';

/** Coloured article pill: "der · masculine" */
export function ArticleBadge({ word, compact = false }: { word: Word; compact?: boolean }) {
  const g = genderOf(word);
  if (g === 'none') return null;
  const s = genderStyles[g];
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1', s.bg, s.text, s.ring)}>
      {g === 'plural' ? 'die' : g}
      {!compact && <span className="font-medium opacity-75">· {s.label}</span>}
    </span>
  );
}

/** The German word with its article coloured by gender. */
export function GermanWord({ word, className }: { word: Word; className?: string }) {
  const g = genderOf(word);
  const article = g === 'plural' ? 'die' : word.article;
  return (
    <span className={className}>
      {article && <span className={cn(genderStyles[g].text, 'mr-[0.3em] font-medium')}>{article}</span>}
      {word.de}
    </span>
  );
}

/** Picture for a word: emoji or big display text, on a soft gender-tinted disc. */
export function WordPicture({ word, size = 'md' }: { word: Word; size?: 'sm' | 'md' | 'lg' }) {
  const g = genderOf(word);
  const dims = size === 'lg' ? 'h-36 w-36 text-7xl' : size === 'sm' ? 'h-12 w-12 text-2xl' : 'h-20 w-20 text-4xl';
  const textSize = size === 'lg' ? 'text-6xl' : size === 'sm' ? 'text-lg' : 'text-3xl';
  return (
    <div className={cn('grid shrink-0 place-items-center rounded-full', dims, g === 'none' ? 'bg-gold-500/12' : genderStyles[g].bg)} aria-hidden>
      {word.display ? (
        <span className={cn('font-display font-semibold text-ink-900 dark:text-paper', textSize)}>{word.display}</span>
      ) : (
        <span className="leading-none">{word.emoji ?? '📝'}</span>
      )}
    </div>
  );
}
