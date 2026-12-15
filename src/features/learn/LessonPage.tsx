import { useCallback, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { findLesson, units } from '@/content';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { isLessonUnlocked } from '@/lib/progression';
import { stopSpeaking } from '@/lib/speech';
import { ProgressBar } from '@/components/ui/Progress';
import { Button } from '@/components/ui/Button';
import { WordCard } from '@/components/learning/WordCard';
import { GrammarView } from '@/features/grammar/GrammarView';
import { buildQuestions, type Question } from './lesson/questions';
import { QuestionCard } from './lesson/QuestionCard';
import { LessonResults } from './lesson/LessonResults';

type Phase = 'learn' | 'practice' | 'done';

/** Full-screen lesson: learn the cards (or grammar), practise, then see results. */
export function LessonPage() {
  const { lessonId = '' } = useParams();
  const found = findLesson(lessonId);
  const done = useProgress((s) => s.lessons);
  const unlockAll = useSettings((s) => s.unlockAll);

  if (!found) return <Navigate to="/learn" replace />;
  if (!isLessonUnlocked(found.unit, found.index, done, unlockAll)) return <Navigate to={`/learn/${found.unit.id}`} replace />;

  // Key by lesson id so moving to the next lesson starts fresh state
  return <LessonRunner key={lessonId} found={found} />;
}

function LessonRunner({ found }: { found: NonNullable<ReturnType<typeof findLesson>> }) {
  const { lesson, unit, index } = found;
  const completeLesson = useProgress((s) => s.completeLesson);

  const [phase, setPhase] = useState<Phase>('learn');
  const [step, setStep] = useState(0);
  const [questions, setQuestions] = useState<Question[]>(() => buildQuestions(lesson, unit));
  const [qIndex, setQIndex] = useState(0);
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<{ score: number; xp: number; newWords: number } | null>(null);
  const requeued = useRef(new Set<string>());

  const words = lesson.kind === 'grammar' ? [] : lesson.words;
  const safeStep = Math.min(step, Math.max(words.length - 1, 0));
  const learnSteps = lesson.kind === 'grammar' ? 1 : words.length;
  const baseCount = useMemo(() => questions.length - requeued.current.size, [questions]);

  const nextHref = useMemo(() => {
    if (unit.lessons[index + 1]) return `/lesson/${unit.lessons[index + 1].id}`;
    const nextUnit = units.find((u) => u.number === unit.number + 1);
    return nextUnit ? `/lesson/${nextUnit.lessons[0].id}` : null;
  }, [unit, index]);

  // Overall progress across both phases
  const progress =
    phase === 'learn'
      ? (step / learnSteps) * 0.5
      : phase === 'practice'
        ? 0.5 + (Object.keys(firstTry).length / Math.max(baseCount, 1)) * 0.5
        : 1;

  const startPractice = () => {
    if (phase !== 'learn') return;
    stopSpeaking();
    setPhase('practice');
  };

  const finished = useRef(false);
  const finish = (answers: Record<string, boolean>) => {
    if (finished.current) return; // never record the same attempt twice
    finished.current = true;
    const total = Object.keys(answers).length || 1;
    const right = Object.values(answers).filter(Boolean).length;
    const score = Math.round((right / total) * 100);
    const before = useProgress.getState().cards;
    const newWords = words.filter((w) => !before[w.id]).length;
    const xp = completeLesson(lesson.id, score, words.map((w) => w.id));
    setResult({ score, xp, newWords });
    setPhase('done');
  };

  const onAnswer = useCallback(
    (correct: boolean) => {
      const q = questions[qIndex];
      const answers = q.id in firstTry ? firstTry : { ...firstTry, [q.id]: correct };
      setFirstTry(answers);

      let queue = questions;
      // A missed question comes back once at the end of the lesson
      if (!correct && !requeued.current.has(q.id)) {
        requeued.current.add(q.id);
        queue = [...questions, { ...q, id: q.id }];
        setQuestions(queue);
      }
      if (qIndex + 1 < queue.length) setQIndex(qIndex + 1);
      else finish(answers);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questions, qIndex, firstTry],
  );

  const retry = () => {
    finished.current = false;
    requeued.current = new Set();
    setQuestions(buildQuestions(lesson, unit));
    setQIndex(0);
    setFirstTry({});
    setResult(null);
    setPhase('practice');
  };

  return (
    <div className="app-bg flex min-h-dvh flex-col">
      {/* Focus-mode top bar */}
      <header className="sticky top-0 z-20 border-b border-ink-100 bg-paper/90 backdrop-blur dark:border-ink-800 dark:bg-paper-dark/90">
        <div className="mx-auto flex max-w-2xl items-center gap-4 px-4 py-3">
          <Link to={`/learn/${unit.id}`} onClick={stopSpeaking} aria-label="Close lesson" className="grid h-10 w-10 place-items-center rounded-xl text-ink-400 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-paper">
            <X size={22} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink-400">
              Unit {unit.number} · {lesson.title} · {phase === 'learn' ? 'Learn' : phase === 'practice' ? 'Practice' : 'Done'}
            </p>
            <ProgressBar value={progress} className="mt-1.5" label="Lesson progress" />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-10 pt-6">
        <AnimatePresence mode="wait">
          {phase === 'learn' && lesson.kind !== 'grammar' && (
            <motion.div key={`w-${safeStep}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }} className="flex flex-1 flex-col">
              <p className="mb-3 text-center text-sm font-medium text-ink-400">
                Word {safeStep + 1} of {words.length}
              </p>
              <WordCard word={words[safeStep]} />
              <div className="mt-5 flex gap-3">
                <Button variant="secondary" size="lg" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={safeStep === 0} aria-label="Previous word">
                  <ArrowLeft size={18} />
                </Button>
                {safeStep + 1 < words.length ? (
                  // Clamp: fast double-clicks during the exit animation must not skip past the last card
                  <Button size="lg" className="flex-1" onClick={() => setStep((s) => Math.min(s + 1, words.length - 1))}>Next <ArrowRight size={18} /></Button>
                ) : (
                  <Button variant="gold" size="lg" className="flex-1" onClick={startPractice}>Start practice <ArrowRight size={18} /></Button>
                )}
              </div>
            </motion.div>
          )}

          {phase === 'learn' && lesson.kind === 'grammar' && (
            <motion.div key="grammar" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <p className="eyebrow mb-2">Grammar · {lesson.subtitle}</p>
              <h1 className="mb-6 text-4xl font-semibold">{lesson.title}</h1>
              <GrammarView blocks={lesson.blocks} />
              <Button variant="gold" size="lg" block className="mt-8" onClick={startPractice}>
                Practise {lesson.checks.length} questions <ArrowRight size={18} />
              </Button>
            </motion.div>
          )}

          {phase === 'practice' && questions[qIndex] && (
            <motion.div key={`q-${qIndex}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }} className="flex flex-1 flex-col">
              <QuestionCard question={questions[qIndex]} onContinue={onAnswer} />
            </motion.div>
          )}

          {phase === 'done' && result && (
            <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-1 flex-col">
              <LessonResults
                score={result.score}
                xp={result.xp}
                newWords={result.newWords}
                nextHref={nextHref}
                unitHref={`/learn/${unit.id}`}
                onRetry={retry}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
