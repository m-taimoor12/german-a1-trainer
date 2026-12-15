import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Lightbulb, Mic, Sparkles } from 'lucide-react';
import { findTopic, topicWords, type TopicWidget } from '@/content/topics';
import { useProgress } from '@/store/progress';
import { ButtonLink, Button } from '@/components/ui/Button';
import { RichText } from '@/components/ui/RichText';
import { WordCard } from '@/components/learning/WordCard';
import { GermanWord, WordPicture } from '@/components/learning/WordBits';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { AlphabetGrid } from '@/features/grammar/widgets/AlphabetGrid';
import { NumberExplorer } from '@/features/grammar/widgets/NumberExplorer';
import { FamilyTree, Possessives } from '@/features/grammar/widgets/FamilyWidgets';
import { ClockWidget } from '@/features/grammar/widgets/ClockWidget';
import { ColourSwatches, CountAlong, MonthsSeasons, WeatherBoard, WeekWidget } from './TopicWidgets';
import { cn, spokenText } from '@/lib/utils';

const WIDGETS: Record<TopicWidget, { title: string; C: () => React.ReactElement }> = {
  'count-along': { title: 'Count along', C: CountAlong },
  'number-explorer': { title: 'Number builder', C: NumberExplorer },
  'family-tree': { title: 'Family tree', C: FamilyTree },
  possessives: { title: 'mein or meine?', C: Possessives },
  week: { title: 'The week', C: WeekWidget },
  'months-seasons': { title: 'Months by season', C: MonthsSeasons },
  clock: { title: 'Clock trainer', C: ClockWidget },
  weather: { title: 'Weather report builder', C: WeatherBoard },
  colours: { title: 'Colour palette', C: ColourSwatches },
  alphabet: { title: 'Alphabet: spell your name', C: AlphabetGrid },
};

/** One topic: visual tools, memory tricks, all its words, flashcards, quiz and speaking. */
export function TopicPage() {
  const { topicId = '' } = useParams();
  const topic = findTopic(topicId);
  const cards = useProgress((s) => s.cards);
  const [deck, setDeck] = useState<number | null>(null);

  if (!topic) return <Navigate to="/topics" replace />;
  const words = topicWords(topic);

  return (
    <div className="space-y-6">
      <Link to="/topics" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper">
        <ArrowLeft size={16} /> All topics
      </Link>

      <header className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-gold-500/15 text-5xl" aria-hidden>{topic.emoji}</div>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Topic · {topic.titleEn}</p>
          <h1 className="mt-1 text-4xl font-semibold">{topic.title}</h1>
          <p className="mt-2 text-ink-500 dark:text-ink-300">{topic.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setDeck(0)}><BookOpen size={15} /> Flashcards</Button>
            <ButtonLink to={`/quiz/topic/${topic.id}`} size="sm" variant="gold"><Sparkles size={15} /> Quiz this topic</ButtonLink>
            <ButtonLink to={`/speak?topic=${topic.id}`} size="sm" variant="secondary"><Mic size={15} /> Speak these words</ButtonLink>
          </div>
        </div>
      </header>

      {/* Flashcard deck */}
      {deck !== null && words[deck] && (
        <section aria-label="Flashcards" className="mx-auto max-w-xl">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink-400">Card {deck + 1} of {words.length}</p>
            <button type="button" onClick={() => setDeck(null)} className="text-sm font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-paper">Close cards</button>
          </div>
          <WordCard key={words[deck].id} word={words[deck]} />
          <div className="mt-4 flex gap-3">
            <Button variant="secondary" size="lg" onClick={() => setDeck(Math.max(0, deck - 1))} disabled={deck === 0} aria-label="Previous card"><ArrowLeft size={18} /></Button>
            {deck + 1 < words.length ? (
              <Button size="lg" className="flex-1" onClick={() => setDeck(deck + 1)}>Next <ArrowRight size={18} /></Button>
            ) : (
              <ButtonLink to={`/quiz/topic/${topic.id}`} size="lg" variant="gold" className="flex-1">Now take the quiz <ArrowRight size={18} /></ButtonLink>
            )}
          </div>
        </section>
      )}

      {/* Visual tools */}
      {topic.widgets?.map((w) => {
        const { title, C } = WIDGETS[w];
        return (
          <section key={w} className="card p-4 sm:p-6">
            <h2 className="mb-4 text-xl font-semibold">{title}</h2>
            <C />
          </section>
        );
      })}

      {/* Memory tricks */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold"><Lightbulb size={20} className="text-gold-500" /> Quick tricks to remember</h2>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {topic.tricks.map((t, i) => (
            <div key={t.title} className="flex gap-3 rounded-2xl bg-plural/6 p-4 ring-1 ring-plural/15">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-plural/15 text-sm font-bold text-plural">{i + 1}</span>
              <div className="min-w-0">
                <p className="font-semibold">{t.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-ink-600 dark:text-ink-200"><RichText text={t.body} /></p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* All words */}
      <section>
        <h2 className="mb-3 text-xl font-semibold">Words <span className="text-base font-normal text-ink-400">({words.length})</span></h2>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {words.map((w, i) => (
            <li key={w.id}>
              <div className="card flex items-center gap-3 p-3">
                <button type="button" onClick={() => { setDeck(i); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`Open card: ${w.de}`}>
                  <WordPicture word={w} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p lang="de" className="truncate font-semibold"><GermanWord word={w} /></p>
                    <p className="truncate text-sm text-ink-500 dark:text-ink-300">{w.en}</p>
                    {w.memory && <p className="truncate text-xs text-plural">🧠 {w.memory}</p>}
                  </div>
                </button>
                <span className={cn('h-2 w-2 shrink-0 rounded-full', cards[w.id] ? 'bg-das' : 'bg-transparent')} aria-label={cards[w.id] ? 'Learned' : undefined} />
                <SpeakButton text={spokenText(w)} size="sm" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
