import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { findTopic, topicWords } from '@/content/topics';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CircleCheck, CircleX, Mic, RotateCcw } from 'lucide-react';
import { allWords, findWord, units } from '@/content';
import { useProgress } from '@/store/progress';
import { recognitionSupported } from '@/lib/speech';
import type { PronunciationResult, Verdict } from '@/lib/pronunciation';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Progress';
import { ArticleBadge, GermanWord, WordPicture } from '@/components/learning/WordBits';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { PronounceCheck } from '@/components/learning/PronounceCheck';
import { SyllableTrainer } from '@/components/learning/SyllableTrainer';
import { cn, shuffle, spokenText } from '@/lib/utils';
import type { Word } from '@/types/content';

const ROUND = 10;

/**
 * Picks today's speaking words: learned words you pronounce worst come first,
 * topped up with words from Unit 1 for brand-new learners.
 */
function pickWords(cards: Record<string, unknown>, scores: Record<string, { best: number; attempts: number }>): Word[] {
  const learned = Object.keys(cards).map((id) => findWord(id)?.word).filter((w): w is Word => Boolean(w));
  const weakFirst = shuffle(learned).sort((a, b) => (scores[a.id]?.best ?? -1) - (scores[b.id]?.best ?? -1));
  const picked = weakFirst.slice(0, ROUND);
  if (picked.length < ROUND) {
    const starter = units[0].lessons.flatMap((l) => (l.kind === 'grammar' ? [] : l.words));
    for (const w of [...starter, ...allWords]) {
      if (picked.length >= ROUND) break;
      if (!picked.includes(w)) picked.push(w);
    }
  }
  return picked;
}

export function SpeakPage() {
  const cards = useProgress((s) => s.cards);
  const scores = useProgress((s) => s.pronunciation);
  const [params] = useSearchParams();
  const topic = findTopic(params.get('topic') ?? '');
  const [round, setRound] = useState(0);
  // Pick once per round (not on every score update)
  const words = useMemo(
    () => (topic ? shuffle(topicWords(topic)).slice(0, ROUND) : pickWords(cards, scores)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round, topic?.id],
  );
  const [pos, setPos] = useState(0);
  const [results, setResults] = useState<Record<string, Verdict>>({});

  const word = words[pos];
  const finished = pos >= words.length;

  const onResult = (r: PronunciationResult) => {
    // Keep the best verdict per word this round
    setResults((prev) => {
      const old = prev[word.id];
      const rank = { wrong: 0, close: 1, correct: 2 };
      return !old || rank[r.verdict] > rank[old] ? { ...prev, [word.id]: r.verdict } : prev;
    });
  };

  const restart = () => {
    setRound((r) => r + 1);
    setPos(0);
    setResults({});
  };

  const correct = Object.values(results).filter((v) => v === 'correct').length;

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        eyebrow={topic ? `Aussprache · ${topic.emoji} ${topic.titleEn}` : 'Aussprache-Trainer'}
        title="Speak"
        description="Listen, then say the word into your microphone. I'll tell you if a German listener would understand you."
      />

      {!recognitionSupported && (
        <div className="mb-4 rounded-2xl bg-gold-500/12 px-4 py-3 text-sm text-ink-700 ring-1 ring-gold-500/30 dark:text-ink-100">
          <strong>Tip:</strong> open Wortweg in <strong>Chrome</strong> or <strong>Edge</strong> to get your pronunciation checked. Here you can still listen and repeat.
        </div>
      )}

      {!finished && word && (
        <>
          <div className="mb-4 flex items-center gap-3">
            <ProgressBar value={pos / words.length} className="flex-1" label="Round progress" />
            <span className="text-sm font-semibold tabular-nums text-ink-400">{pos + 1} / {words.length}</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.article key={`${round}-${word.id}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="card flex flex-col items-center px-6 pb-7 pt-8 text-center">
              <WordPicture word={word} size="lg" />
              <div className="mt-4"><ArticleBadge word={word} /></div>
              <h2 lang="de" className={cn('mt-2 font-display font-semibold leading-tight', word.de.length > 22 ? 'text-3xl' : 'text-4xl')}>
                <GermanWord word={word} />
              </h2>
              <p className="mt-1.5 text-ink-500 dark:text-ink-300">{word.en}</p>
              {word.tip && <p className="mt-2 max-w-sm text-sm text-ink-400">💡 {word.tip}</p>}
              <div className="mt-5"><SpeakButton text={spokenText(word)} size="lg" withSlow autoPlay /></div>
              {word.parts && <div className="mt-5 flex w-full justify-center"><SyllableTrainer word={word} /></div>}
              <div className="mt-6 w-full border-t border-ink-100 pt-5 dark:border-ink-800">
                <PronounceCheck word={word} onResult={onResult} />
              </div>
            </motion.article>
          </AnimatePresence>

          <Button size="lg" block className="mt-4" variant={results[word.id] ? 'primary' : 'secondary'} onClick={() => setPos((p) => p + 1)}>
            {results[word.id] ? 'Next word' : 'Skip'} <ArrowRight size={18} />
          </Button>
        </>
      )}

      {finished && (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-6 text-center">
          <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-gold-500/15 text-gold-600"><Mic size={30} /></div>
          <h2 className="text-3xl font-semibold">Round complete!</h2>
          <p className="mt-1 text-ink-500 dark:text-ink-300">
            {correct} of {words.length} words understood perfectly.
          </p>
          <ul className="mt-5 grid grid-cols-1 gap-1.5 text-left sm:grid-cols-2">
            {words.map((w) => {
              const v = results[w.id];
              return (
                <li key={w.id} className="flex items-center gap-2 rounded-xl bg-ink-50 px-3 py-2 text-sm dark:bg-ink-800/50">
                  {v === 'correct' ? <CircleCheck size={17} className="text-das" /> : v ? <CircleX size={17} className={v === 'close' ? 'text-gold-500' : 'text-die'} /> : <span className="h-[17px] w-[17px] rounded-full border border-ink-300" />}
                  <span lang="de" className="truncate font-medium"><GermanWord word={w} /></span>
                </li>
              );
            })}
          </ul>
          <Button size="lg" className="mt-6" onClick={restart}><RotateCcw size={17} /> New round</Button>
        </motion.section>
      )}
    </div>
  );
}
