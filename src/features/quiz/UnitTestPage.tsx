import { useMemo, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { findUnit, units, unitWords } from '@/content';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { isUnitTestOpen, UNIT_TEST_PASS } from '@/lib/progression';
import { Button, ButtonLink } from '@/components/ui/Button';
import { buildQuiz } from './build';
import { unitChecks } from './pickers';
import { QuizPlayer, scoreOf } from './QuizPlayer';
import { QuizResults } from './QuizResults';
import { FocusLayout, QuizIntro } from './FocusLayout';
import type { AnswerRecord } from './types';

const QUESTIONS = 15;

/**
 * End-of-unit test. No hints during the test; answers are shown at the end.
 * Passing (70%) opens the next unit. After a fail, the next attempt uses different questions.
 */
export function UnitTestPage() {
  const { unitId = '' } = useParams();
  const unit = findUnit(unitId);
  const state = useProgress();
  const unlockAll = useSettings((s) => s.unlockAll);
  const record = unit ? state.unitTests[unit.id] : undefined;
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'intro' | 'test' | 'done'>('intro');
  const [result, setResult] = useState<{ records: AnswerRecord[]; score: number; xp: number; passed: boolean } | null>(null);
  const finished = useRef(false);

  const questions = useMemo(() => {
    if (!unit) return [];
    const lastFailed = record && !record.passed ? record.lastIds : [];
    return buildQuiz({
      words: unitWords(unit),
      checks: unitChecks(unit.id),
      count: QUESTIONS,
      grammarShare: 0.35,
      withMatch: true,
      excludeIds: lastFailed,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit?.id, round]);

  if (!unit) return <Navigate to="/learn" replace />;
  if (!isUnitTestOpen(unit, state.lessons, unlockAll, state.unitTests)) return <Navigate to={`/learn/${unit.id}`} replace />;

  const next = units.find((u) => u.number === unit.number + 1);

  const onFinish = (records: AnswerRecord[]) => {
    if (finished.current) return;
    finished.current = true;
    const score = scoreOf(records);
    const passed = score >= UNIT_TEST_PASS;
    state.recordAnswers(records.map((r) => ({ wordId: r.question.word?.id, correct: r.correct })));
    const xp = state.recordUnitTest(unit.id, score, passed, records.map((r) => r.question.id));
    setResult({ records, score, xp, passed });
    setPhase('done');
  };

  const retry = () => {
    finished.current = false;
    setResult(null);
    setRound((r) => r + 1);
    setPhase('test');
  };

  return (
    <FocusLayout title={`Unit ${unit.number} test · ${unit.title}`} closeTo={`/learn/${unit.id}`}>
      {phase === 'intro' && (
        <QuizIntro
          emoji="📝"
          title={`Unit ${unit.number} test`}
          lines={[
            `${QUESTIONS} questions about everything in "${unit.title}"`,
            `Pass mark: ${UNIT_TEST_PASS}%${next ? ` · passing opens Unit ${next.number}` : ' · passing gets you closer to the final exam'}`,
            'No right/wrong hints during the test: all answers are shown at the end',
            record ? `Your best so far: ${record.best}%${record.passed ? ' ✅ passed' : ''}` : 'Different questions every attempt',
          ]}
        >
          <Button variant="gold" size="lg" block onClick={() => setPhase('test')}>Start the test <ArrowRight size={18} /></Button>
          <ButtonLink to={`/learn/${unit.id}`} variant="secondary" block>Review the unit first</ButtonLink>
        </QuizIntro>
      )}

      {phase === 'test' && <QuizPlayer key={round} questions={questions} onFinish={onFinish} examMode />}

      {phase === 'done' && result && (
        <QuizResults
          records={result.records}
          score={result.score}
          xp={result.xp}
          passMark={UNIT_TEST_PASS}
          title={result.passed ? 'Bestanden! 🎉 Passed' : 'Nicht bestanden: not yet'}
          subtitle={result.passed
            ? next ? `Unit ${next.number} · ${next.title} is now open.` : 'All units done: the A1 final exam is waiting!'
            : `You need ${UNIT_TEST_PASS}%. Look at your mistakes below; the next try has new questions.`}
        >
          {result.passed ? (
            next ? (
              <ButtonLink to={`/learn/${next.id}`} size="lg" block>Start Unit {next.number} <ArrowRight size={18} /></ButtonLink>
            ) : (
              <ButtonLink to="/exam" size="lg" block>Go to the A1 exam <ArrowRight size={18} /></ButtonLink>
            )
          ) : (
            <Button size="lg" block onClick={retry}><RotateCcw size={17} /> Try again (new questions)</Button>
          )}
          <ButtonLink to={`/learn/${unit.id}`} variant="secondary" block>Back to the unit</ButtonLink>
        </QuizResults>
      )}
    </FocusLayout>
  );
}
