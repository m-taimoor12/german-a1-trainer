import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, PartyPopper } from 'lucide-react';
import { findWord } from '@/content';
import { useProgress } from '@/store/progress';
import { dateKey, daysBetween } from '@/lib/dates';
import { isDue, previewInterval, type Grade } from '@/lib/srs';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Progress';
import { ArticleBadge, GermanWord, WordPicture } from '@/components/learning/WordBits';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { PronounceCheck } from '@/components/learning/PronounceCheck';
import { MemoryHint, SyllableTrainer } from '@/components/learning/SyllableTrainer';
import { genderOf, genderStyles } from '@/components/learning/gender';
import { cn, shuffle, spokenText } from '@/lib/utils';

const GRADES: { grade: Grade; label: string; hint: string; cls: string }[] = [
  { grade: 'again', label: 'Again', hint: 'Forgot', cls: 'border-die/40 text-die hover:bg-die/10' },
  { grade: 'hard', label: 'Hard', hint: 'Struggled', cls: 'border-gold-500/50 text-gold-600 hover:bg-gold-500/10' },
  { grade: 'good', label: 'Good', hint: 'Knew it', cls: 'border-der/40 text-der hover:bg-der/10' },
  { grade: 'easy', label: 'Easy', hint: 'Instant', cls: 'border-das/40 text-das hover:bg-das/10' },
];

/** Spaced-repetition review: see the picture + meaning, recall the German, rate yourself. */
export function ReviewPage() {
  const today = dateKey();
  const cards = useProgress((s) => s.cards);
  const gradeCard = useProgress((s) => s.gradeCard);

  // Build the queue once per visit so grading doesn't reshuffle it
  const [queue, setQueue] = useState<string[]>(() =>
    shuffle(Object.entries(cards).filter(([id, c]) => isDue(c, today) && findWord(id)).map(([id]) => id)),
  );
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  const id = queue[pos];
  const word = id ? findWord(id)?.word : undefined;

  useEffect(() => {
    setRevealed(false);
  }, [pos]);

  // Keyboard: Space reveals, 1–4 grade
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (!revealed && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
        grade(GRADES[Number(e.key) - 1].grade);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function grade(g: Grade) {
    if (!id) return;
    gradeCard(id, g);
    setReviewed((n) => n + 1);
    if (g === 'again') setQueue((q) => [...q, id]); // see it again this session
    setPos((p) => p + 1);
  }

  const learnedCount = Object.keys(cards).length;

  if (learnedCount === 0) {
    return (
      <>
        <PageHeader eyebrow="Spaced repetition" title="Review" />
        <EmptyState icon="🗂️" title="No words to review yet" body="Finish your first lesson. Its words will come back here at the right time so you don't forget them." action={<ButtonLink to="/learn">Start learning</ButtonLink>} />
      </>
    );
  }

  if (!word) {
    const nextDue = Object.values(cards).map((c) => c.due).sort()[0];
    const inDays = nextDue ? daysBetween(today, nextDue) : null;
    return (
      <>
        <PageHeader eyebrow="Spaced repetition" title="Review" />
        <EmptyState
          icon={<PartyPopper size={48} className="text-gold-500" />}
          title={reviewed > 0 ? `Done! ${reviewed} reviews today` : 'All caught up!'}
          body={inDays !== null && inDays > 0 ? `Your next words are due in ${inDays} day${inDays === 1 ? '' : 's'}. Meanwhile, practise speaking or learn something new.` : 'Great job keeping your words fresh.'}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink to="/speak" variant="gold">Practise speaking</ButtonLink>
              <ButtonLink to="/learn" variant="secondary">Next lesson</ButtonLink>
            </div>
          }
        />
      </>
    );
  }

  const g = genderOf(word);
  const card = cards[word.id];

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader eyebrow="Spaced repetition" title="Review" description="Say the German out loud first, then reveal the answer and rate yourself honestly." />

      <div className="mb-4 flex items-center gap-3">
        <ProgressBar value={pos / Math.max(queue.length, 1)} className="flex-1" label="Review progress" />
        <span className="text-sm font-semibold tabular-nums text-ink-400">{Math.min(pos + 1, queue.length)} / {queue.length}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.article key={`${word.id}-${pos}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }} className="card overflow-hidden">
          <div className={cn('h-1.5', revealed ? genderStyles[g].bar : 'bg-ink-100 dark:bg-ink-800')} aria-hidden />
          <div className="flex flex-col items-center px-6 pb-7 pt-8 text-center">
            <WordPicture word={word} size="lg" />
            <p className="mt-5 text-2xl font-medium text-ink-700 dark:text-ink-100">{word.en}</p>
            {word.kind === 'noun' && !revealed && <p className="mt-1 text-sm text-ink-400">Remember the article!</p>}

            {revealed ? (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex w-full flex-col items-center">
                <div className="mb-2"><ArticleBadge word={word} /></div>
                <h2 lang="de" className="font-display text-4xl font-semibold"><GermanWord word={word} /></h2>
                <div className="mt-4"><SpeakButton text={spokenText(word)} withSlow autoPlay /></div>
                {word.parts && <div className="mt-4 flex w-full justify-center"><SyllableTrainer word={word} /></div>}
                {word.memory && <MemoryHint text={word.memory} className="mt-3" />}
                <div className="mt-5 w-full border-t border-ink-100 pt-4 dark:border-ink-800">
                  <PronounceCheck word={word} compact />
                </div>
              </motion.div>
            ) : (
              <Button size="lg" className="mt-8" onClick={() => setRevealed(true)}>
                <Eye size={18} /> Show answer
              </Button>
            )}
          </div>
        </motion.article>
      </AnimatePresence>

      {revealed && (
        <div className="mt-4 grid grid-cols-4 gap-2" role="group" aria-label="How well did you remember?">
          {GRADES.map((gr, i) => (
            <button
              key={gr.grade}
              type="button"
              onClick={() => grade(gr.grade)}
              className={cn('flex flex-col items-center rounded-2xl border-2 bg-white py-2.5 font-semibold transition active:scale-95 dark:bg-ink-900', gr.cls)}
            >
              <span>{gr.label}</span>
              <span className="text-[0.7rem] font-medium text-ink-400">
                <span className="hidden sm:inline">{i + 1} · </span>{card ? previewInterval(card, gr.grade, today) : gr.hint}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
