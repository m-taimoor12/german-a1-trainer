import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { units, unitWords } from '@/content';
import { useProgress } from '@/store/progress';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { GermanWord, WordPicture } from '@/components/learning/WordBits';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { genderStyles } from '@/components/learning/gender';
import { cn, spokenText, withArticle } from '@/lib/utils';

type Filter = 'all' | 'learned' | 'nouns' | 'phrases';

/** Searchable dictionary of every word in the course, with gender colours. */
export function WordsPage() {
  const cards = useProgress((s) => s.cards);
  const [query, setQuery] = useState('');
  const [unitId, setUnitId] = useState<string>('all');
  const [filter, setFilter] = useState<Filter>('all');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return units
      .filter((u) => unitId === 'all' || u.id === unitId)
      .flatMap((u) => unitWords(u).map((w) => ({ w, unit: u.number })))
      .filter(({ w }) => {
        if (filter === 'learned' && !cards[w.id]) return false;
        if (filter === 'nouns' && w.kind !== 'noun') return false;
        if (filter === 'phrases' && w.kind !== 'phrase') return false;
        return !q || withArticle(w).toLowerCase().includes(q) || w.en.toLowerCase().includes(q);
      });
  }, [query, unitId, filter, cards]);

  const chip = (active: boolean) =>
    cn(
      'rounded-full px-3.5 py-1.5 text-sm font-semibold transition',
      active ? 'bg-ink-900 text-paper dark:bg-paper dark:text-ink-900' : 'bg-white text-ink-500 ring-1 ring-ink-200 hover:text-ink-900 dark:bg-ink-900 dark:ring-ink-700 dark:text-ink-300',
    );

  return (
    <div>
      <PageHeader eyebrow="Wortschatz" title="Words" description="Every word and phrase in the course. Tap the speaker to hear it." />

      {/* Gender legend */}
      <div className="mb-5 flex flex-wrap gap-2 text-xs font-semibold">
        {(['der', 'die', 'das', 'plural'] as const).map((g) => (
          <span key={g} className={cn('rounded-full px-2.5 py-1 ring-1', genderStyles[g].bg, genderStyles[g].text, genderStyles[g].ring)}>
            {g === 'plural' ? 'die (plural)' : g} · {genderStyles[g].label}
          </span>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3">
        <label className="relative block">
          <span className="sr-only">Search words</span>
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in German or English…"
            className="h-12 w-full rounded-2xl border border-ink-200 bg-white pl-11 pr-4 shadow-sm placeholder:text-ink-400 dark:border-ink-700 dark:bg-ink-900"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by unit">
          <button type="button" className={chip(unitId === 'all')} aria-pressed={unitId === 'all'} onClick={() => setUnitId('all')}>All units</button>
          {units.map((u) => (
            <button key={u.id} type="button" className={chip(unitId === u.id)} aria-pressed={unitId === u.id} onClick={() => setUnitId(u.id)}>
              {u.emoji} {u.title}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {(['all', 'learned', 'nouns', 'phrases'] as Filter[]).map((f) => (
            <button key={f} type="button" className={chip(filter === f)} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'Everything' : f === 'learned' ? 'Learned' : f === 'nouns' ? 'Nouns' : 'Phrases'}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-3 text-sm text-ink-400">{list.length} {list.length === 1 ? 'entry' : 'entries'}</p>

      {list.length === 0 ? (
        <EmptyState icon="🔍" title="Nothing found" body={filter === 'learned' ? 'Finish a lesson to add words here.' : 'Try another search or filter.'} />
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(({ w, unit }) => (
            <li key={w.id} className="card flex items-center gap-3 p-3">
              <WordPicture word={w} size="sm" />
              <div className="min-w-0 flex-1">
                <p lang="de" className="truncate font-semibold"><GermanWord word={w} /></p>
                <p className="truncate text-sm text-ink-500 dark:text-ink-300">
                  {w.en}
                  {w.plural && w.plural !== '-' && <span className="text-plural"> · {w.plural}</span>}
                </p>
              </div>
              <span className="hidden text-[0.65rem] font-semibold text-ink-300 sm:block">U{unit}</span>
              {cards[w.id] && <span className="h-2 w-2 shrink-0 rounded-full bg-das" title="Learned" aria-label="Learned" />}
              <SpeakButton text={spokenText(w)} size="sm" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
