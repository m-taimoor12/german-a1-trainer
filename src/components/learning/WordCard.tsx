import { Lightbulb } from 'lucide-react';
import type { Word } from '@/types/content';
import { cn, spokenText } from '@/lib/utils';
import { genderOf, genderStyles } from './gender';
import { ArticleBadge, GermanWord, WordPicture } from './WordBits';
import { SpeakButton } from './SpeakButton';
import { PronounceCheck } from './PronounceCheck';
import { MemoryHint, SyllableTrainer } from './SyllableTrainer';

/** Full picture flashcard used when a word is introduced. */
export function WordCard({ word, autoPlay = true, showPronounce = true }: {
  word: Word;
  autoPlay?: boolean;
  showPronounce?: boolean;
}) {
  const g = genderOf(word);
  const long = word.de.length > 22;

  return (
    <article className="card relative overflow-hidden">
      {/* Gender stripe on top of the card */}
      <div className={cn('h-1.5 w-full', genderStyles[g].bar)} aria-hidden />

      <div className="flex flex-col items-center px-5 pb-6 pt-7 text-center sm:px-8">
        <WordPicture word={word} size="lg" />

        <div className="mt-5 flex min-h-6 items-center gap-2">
          <ArticleBadge word={word} />
          {word.kind !== 'noun' && word.kind !== 'phrase' && (
            <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-semibold text-ink-500 dark:bg-ink-800 dark:text-ink-300">
              {word.kind}
            </span>
          )}
        </div>

        <h2 lang="de" className={cn('mt-3 font-display font-semibold leading-tight text-ink-900 dark:text-paper', long ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl')}>
          <GermanWord word={word} />
        </h2>
        <p className="mt-2 text-lg text-ink-500 dark:text-ink-300">{word.en}</p>
        {word.plural && word.plural !== '-' && (
          <p className="mt-1 text-sm text-ink-400">
            Plural: <span lang="de" className="font-medium text-plural">{word.plural}</span>
          </p>
        )}

        <div className="mt-5">
          <SpeakButton text={spokenText(word)} size="lg" withSlow autoPlay={autoPlay} />
        </div>

        {word.parts && <div className="mt-6 flex w-full justify-center"><SyllableTrainer word={word} /></div>}
        {word.memory && <MemoryHint text={word.memory} className={word.parts ? 'mt-3' : 'mt-6'} />}

        {word.example && (
          <div className="mt-3 flex w-full max-w-md items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3 text-left dark:bg-ink-800/60">
            <div className="min-w-0 flex-1">
              <p lang="de" className="font-medium text-ink-800 dark:text-ink-50">{word.example.de}</p>
              <p className="text-sm text-ink-500 dark:text-ink-300">{word.example.en}</p>
            </div>
            <SpeakButton text={word.example.de} size="sm" />
          </div>
        )}

        {word.tip && (
          <p className="mt-4 flex max-w-md items-start gap-2 text-left text-sm text-ink-600 dark:text-ink-200">
            <Lightbulb size={16} className="mt-0.5 shrink-0 text-gold-500" />
            {word.tip}
          </p>
        )}

        {showPronounce && (
          <div className="mt-6 w-full border-t border-ink-100 pt-5 dark:border-ink-800">
            <p className="eyebrow mb-3">Your turn: say it</p>
            <PronounceCheck word={word} />
          </div>
        )}
      </div>
    </article>
  );
}
