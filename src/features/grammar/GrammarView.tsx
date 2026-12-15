import { Lightbulb, Scale } from 'lucide-react';
import type { GrammarBlock, GrammarWidget } from '@/types/content';
import { RichText } from '@/components/ui/RichText';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { cn } from '@/lib/utils';
import { AlphabetGrid } from './widgets/AlphabetGrid';
import { NumberExplorer } from './widgets/NumberExplorer';
import { FamilyTree, Possessives } from './widgets/FamilyWidgets';
import { ClockWidget } from './widgets/ClockWidget';

const widgets: Record<GrammarWidget, () => React.ReactElement> = {
  alphabet: AlphabetGrid,
  'number-explorer': NumberExplorer,
  'family-tree': FamilyTree,
  possessives: Possessives,
  clock: ClockWidget,
};

/** Renders a grammar lesson's explanation blocks. */
export function GrammarView({ blocks }: { blocks: GrammarBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
    </div>
  );
}

function Block({ block }: { block: GrammarBlock }) {
  switch (block.type) {
    case 'text':
      return (
        <section>
          {block.title && <h3 className="mb-2 text-xl font-semibold">{block.title}</h3>}
          <p className="leading-relaxed text-ink-600 dark:text-ink-200"><RichText text={block.body} /></p>
        </section>
      );

    case 'rule':
      return (
        <div className="flex gap-3 rounded-2xl border-l-4 border-gold-500 bg-gold-500/8 px-4 py-3.5">
          <Scale size={19} className="mt-0.5 shrink-0 text-gold-600" />
          <p className="leading-relaxed text-ink-700 dark:text-ink-100"><RichText text={block.body} /></p>
        </div>
      );

    case 'tip':
      return (
        <div className="flex gap-3 rounded-2xl bg-der/8 px-4 py-3.5">
          <Lightbulb size={19} className="mt-0.5 shrink-0 text-der" />
          <p className="leading-relaxed text-ink-700 dark:text-ink-100"><RichText text={block.body} /></p>
        </div>
      );

    case 'table':
      return (
        <section>
          {block.title && <h3 className="mb-2.5 text-xl font-semibold">{block.title}</h3>}
          <div className="overflow-x-auto rounded-2xl border border-ink-100 dark:border-ink-800">
            <table className="w-full text-left text-[0.95rem]">
              <thead className="bg-ink-50 dark:bg-ink-800/70">
                <tr>
                  {block.headers.map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-400">{h}</th>
                  ))}
                  {block.speakColumn !== undefined && <th className="w-12" aria-label="Listen" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                {block.rows.map((row, r) => (
                  <tr key={r} className="bg-white dark:bg-ink-900">
                    {row.map((cell, c) => (
                      <td
                        key={c}
                        lang={/english|meaning|sounds|note|built|number|literally|used with|level|use$|part|gender|person|how to/i.test(block.headers[c]) ? 'en' : 'de'}
                        className={cn(
                          'px-4 py-2.5',
                          c === block.accentColumn ? 'font-display text-lg font-semibold text-gold-600 dark:text-gold-400' : c === 0 ? 'font-medium' : 'text-ink-500 dark:text-ink-300',
                        )}
                      >
                        {cell}
                      </td>
                    ))}
                    {block.speakColumn !== undefined && (
                      <td className="px-2 py-1.5">
                        <SpeakButton text={block.speakColumn === 2 && block.headers[0] === 'Pronoun' ? `${row[0].split(' / ')[0]} ${row[2]}` : row[block.speakColumn]} size="sm" />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );

    case 'examples':
      return (
        <section>
          {block.title && <h3 className="mb-2.5 text-xl font-semibold">{block.title}</h3>}
          <ul className="space-y-2">
            {block.items.map((ex) => (
              <li key={ex.de} className="flex items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3 dark:bg-ink-800/50">
                <div className="min-w-0 flex-1">
                  <p lang="de" className="font-medium text-ink-800 dark:text-ink-50">{ex.de}</p>
                  <p className="text-sm text-ink-500 dark:text-ink-300">{ex.en}</p>
                </div>
                <SpeakButton text={ex.de} size="sm" />
              </li>
            ))}
          </ul>
        </section>
      );

    case 'widget': {
      const W = widgets[block.widget];
      return (
        <section className="card p-4 sm:p-5">
          {block.title && <h3 className="mb-1 text-xl font-semibold">{block.title}</h3>}
          {block.caption && <p className="mb-4 text-sm text-ink-500 dark:text-ink-300">{block.caption}</p>}
          {!block.caption && block.title && <div className="mb-3" />}
          <W />
        </section>
      );
    }
  }
}
