import { Fragment } from 'react';

/**
 * Tiny formatter for content strings: **bold** and *italic* only.
 * Content is our own (not user input), and React escapes everything else.
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) {
          return <strong key={i} className="font-semibold text-ink-900 dark:text-paper">{p.slice(2, -2)}</strong>;
        }
        if (p.startsWith('*') && p.endsWith('*') && p.length > 2) {
          return <em key={i} className="font-medium not-italic text-gold-600 dark:text-gold-400">{p.slice(1, -1)}</em>;
        }
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}
