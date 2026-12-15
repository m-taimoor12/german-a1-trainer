import { useMemo, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { findTopic, topicWords } from '@/content/topics';
import { useProgress } from '@/store/progress';
import { Button, ButtonLink } from '@/components/ui/Button';
import { buildQuiz } from '@/features/quiz/build';
import { QuizPlayer, scoreOf } from '@/features/quiz/QuizPlayer';
import { QuizResults } from '@/features/quiz/QuizResults';
import { FocusLayout } from '@/features/quiz/FocusLayout';
import type { AnswerRecord } from '@/features/quiz/types';

/** A 10-question quiz on one topic's words. */
export function TopicQuizPage() {
  const { topicId = '' } = useParams();
  const topic = findTopic(topicId);
  const recordAnswers = useProgress((s) => s.recordAnswers);
  const markDone = useProgress((s) => s.markDone);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ records: AnswerRecord[]; score: number } | null>(null);
  const finished = useRef(false);

  const questions = useMemo(() => (topic ? buildQuiz({ words: topicWords(topic), count: 10, withMatch: true }) : []), [topic, round]);
  if (!topic) return <Navigate to="/topics" replace />;

  const onFinish = (records: AnswerRecord[]) => {
    if (finished.current) return;
    finished.current = true;
    recordAnswers(records.map((r) => ({ wordId: r.question.word?.id, correct: r.correct })));
    markDone(`topic-quiz:${topic.id}`, 8);
    setResult({ records, score: scoreOf(records) });
  };

  return (
    <FocusLayout title={`${topic.emoji} ${topic.title} · quiz`} closeTo={`/topics/${topic.id}`}>
      {!result ? (
        <QuizPlayer key={round} questions={questions} onFinish={onFinish} retryWrong />
      ) : (
        <QuizResults records={result.records} score={result.score}>
          <Button size="lg" block onClick={() => { finished.current = false; setResult(null); setRound((r) => r + 1); }}><RotateCcw size={17} /> New questions</Button>
          <ButtonLink to={`/topics/${topic.id}`} variant="secondary" block>Back to the topic</ButtonLink>
        </QuizResults>
      )}
    </FocusLayout>
  );
}
