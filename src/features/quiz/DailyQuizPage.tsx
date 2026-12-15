import { useMemo, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useProgress } from '@/store/progress';
import { dateKey } from '@/lib/dates';
import { Button, ButtonLink } from '@/components/ui/Button';
import { buildQuiz } from './build';
import { dailyQuizWords, learnedChecks, learnedWords } from './pickers';
import { QuizPlayer, scoreOf } from './QuizPlayer';
import { QuizResults } from './QuizResults';
import { FocusLayout, QuizIntro } from './FocusLayout';
import type { AnswerRecord } from './types';

const QUESTIONS = 12;

/** A fresh quiz every day, built from what you learned (weak and due words first). */
export function DailyQuizPage() {
  const today = dateKey();
  const state = useProgress();
  const doneToday = state.dailyQuiz[today];
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'done'>('intro');
  const [result, setResult] = useState<{ records: AnswerRecord[]; score: number; xp: number } | null>(null);
  const finished = useRef(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => buildQuiz({
    words: dailyQuizWords(state, today, QUESTIONS),
    checks: learnedChecks(state),
    count: QUESTIONS,
    grammarShare: 0.25,
    withMatch: true,
  }), [round]);

  const onFinish = (records: AnswerRecord[]) => {
    if (finished.current) return;
    finished.current = true;
    const score = scoreOf(records);
    state.recordAnswers(records.map((r) => ({ wordId: r.question.word?.id, correct: r.correct })));
    const xp = state.recordDailyQuiz(score);
    setResult({ records, score, xp });
    setPhase('done');
  };

  const again = () => {
    finished.current = false;
    setResult(null);
    setRound((r) => r + 1);
    setPhase('quiz');
  };

  const learnedCount = learnedWords(state).length;

  return (
    <FocusLayout title="Daily quiz" closeTo="/practice">
      {phase === 'intro' && (
        <QuizIntro
          emoji="🗓️"
          title="Tägliches Quiz"
          lines={[
            `${QUESTIONS} questions, mixed types: choose, type, listen, order, match`,
            learnedCount >= 4 ? 'Built from YOUR words: due and weak words first' : 'You\'re new, so it uses Unit 1 words',
            'At the end you see every answer with the correct solution',
            doneToday !== undefined ? `✅ Done today: ${doneToday}%. You can play again for practice.` : '⭐ +10 XP bonus for the first quiz today',
          ]}
        >
          <Button variant="gold" size="lg" block onClick={() => setPhase('quiz')}>Start quiz <ArrowRight size={18} /></Button>
        </QuizIntro>
      )}
      {phase === 'quiz' && <QuizPlayer key={round} questions={questions} onFinish={onFinish} />}
      {phase === 'done' && result && (
        <QuizResults records={result.records} score={result.score} xp={result.xp}>
          <Button size="lg" block onClick={again}><RotateCcw size={17} /> New quiz</Button>
          <ButtonLink to="/practice" variant="secondary" block>Back to practice</ButtonLink>
        </QuizResults>
      )}
    </FocusLayout>
  );
}
