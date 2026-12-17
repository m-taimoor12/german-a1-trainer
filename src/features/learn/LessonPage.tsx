import { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, RotateCcw, X } from 'lucide-react';
import { findLesson, units } from '@/content';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { isLessonUnlocked } from '@/lib/progression';
import { stopSpeaking } from '@/lib/speech';
import { ProgressBar } from '@/components/ui/Progress';
import { Button, ButtonLink } from '@/components/ui/Button';
import { WordCard } from '@/components/learning/WordCard';
import { GrammarView } from '@/features/grammar/GrammarView';
import type { Lesson, Unit } from '@/types/content';
import { buildQuiz } from '@/features/quiz/build';
import { QuizPlayer, scoreOf } from '@/features/quiz/QuizPlayer';
import { QuizResults } from '@/features/quiz/QuizResults';
import type { AnswerRecord, Question } from '@/features/quiz/types';

type Phase = 'learn' | 'practice' | 'done';

/** Practice questions for a lesson: grammar checks, or a varied mix for words. */
export function lessonQuestions(lesson: Lesson, unit: Unit): Question[] {
  if (lesson.kind === 'grammar') {
    return buildQuiz({
      words: [],
      checks: lesson.checks.map((check, i) => ({ check, id: `chk:${lesson.id}:${i}` })),
      count: lesson.checks.length,
      grammarShare: 1,
    });
  }
  const pool = unit.lessons.flatMap((l) => (l.kind === 'grammar' ? [] : l.words));
  return buildQuiz({
    words: lesson.words,
    count: Math.min(12, lesson.words.length + 2),
    withMatch: lesson.words.length >= 6,
    pool: pool.length >= 8 ? pool : undefined,
  });
}

/** Full-screen lesson: learn the cards (or grammar), practise, then see results. */
export function LessonPage() {
  const { lessonId = '' } = useParams();
  const found = findLesson(lessonId);
  const done = useProgress((s) => s.lessons);
  const tests = useProgress((s) => s.unitTests);
  const unlockAll = useSettings((s) => s.unlockAll);

  if (!found) return <Navigate to="/learn" replace />;
  if (!isLessonUnlocked(found.unit, found.index, done, unlockAll, tests)) return <Navigate to={`/learn/${found.unit.id}`} replace />;

  // Key by lesson id so moving to the next lesson starts fresh state
  return <LessonRunner key={lessonId} found={found} />;
}

function LessonRunner({ found }: { found: NonNullable<ReturnType<typeof findLesson>> }) {
  const { lesson, unit, index } = found;
  const completeLesson = useProgress((s) => s.completeLesson);
  const recordAnswers = useProgress((s) => s.recordAnswers);

  const [phase, setPhase] = useState<Phase>('learn');
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ records: AnswerRecord[]; score: number; xp: number } | null>(null);
  const finished = useRef(false);

  const words = lesson.kind === 'grammar' ? [] : lesson.words;
  const safeStep = Math.min(step, Math.max(words.length - 1, 0));
  const learnSteps = lesson.kind === 'grammar' ? 1 : words.length;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => lessonQuestions(lesson, unit), [lesson, unit, round]);

  const isLastLesson = index === unit.lessons.length - 1;
  const nextHref = useMemo(() => {
    if (unit.lessons[index + 1]) return `/lesson/${unit.lessons[index + 1].id}`;
    return `/test/${unit.id}`; // after the last lesson comes the unit test
  }, [unit, index]);

  const progress = phase === 'learn' ? (safeStep / learnSteps) * 0.5 : phase === 'practice' ? 0.5 : 1;

  const startPractice = () => {
    if (phase !== 'learn') return;
    stopSpeaking();
    setPhase('practice');
  };

  const onFinish = (records: AnswerRecord[]) => {
    if (finished.current) return; // never record the same attempt twice
    finished.current = true;
    const score = scoreOf(records);
    recordAnswers(records.map((r) => ({ wordId: r.question.word?.id, correct: r.correct })));
    const xp = completeLesson(lesson.id, score, words.map((w) => w.id));
    setResult({ records, score, xp });
    setPhase('done');
  };

  const retry = () => {
    finished.current = false;
    setResult(null);
    setRound((r) => r + 1);
    setPhase('practice');
  };

  const nextUnit = units.find((u) => u.number === unit.number + 1);

  return (
    <div className="app-bg flex min-h-dvh flex-col">
      {/* Focus-mode top bar */}
      <header className="sticky top-0 z-20 border-b border-ink-100 bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur dark:border-ink-800 dark:bg-paper-dark/90">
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
              <p className="mb-3 text-center text-sm font-medium text-ink-400">Word {safeStep + 1} of {words.length}</p>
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

          {phase === 'practice' && (
            <motion.div key={`practice-${round}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-1 flex-col">
              <QuizPlayer questions={questions} onFinish={onFinish} retryWrong />
            </motion.div>
          )}

          {phase === 'done' && result && (
            <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-1 flex-col">
              <QuizResults records={result.records} score={result.score} xp={result.xp}>
                <ButtonLink to={nextHref} size="lg" block>
                  {isLastLesson ? `Take the Unit ${unit.number} test` : 'Next lesson'} <ArrowRight size={18} />
                </ButtonLink>
                <div className="flex gap-2.5">
                  <Button variant="secondary" className="flex-1" onClick={retry}><RotateCcw size={16} /> Repeat</Button>
                  <ButtonLink to={`/learn/${unit.id}`} variant="secondary" className="flex-1">Unit overview</ButtonLink>
                </div>
                {isLastLesson && nextUnit && <p className="text-center text-xs text-ink-400">Pass the unit test to open Unit {nextUnit.number}.</p>}
              </QuizResults>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
