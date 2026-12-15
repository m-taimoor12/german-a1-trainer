import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { AnswerRecord, Question } from './types';
import { QuestionView } from './QuestionView';
import { ProgressBar } from '@/components/ui/Progress';

/**
 * Plays a list of questions. With `retryWrong`, each missed question comes back
 * once at the end; the score always uses the FIRST answer to each question.
 */
export function QuizPlayer({ questions, onFinish, retryWrong = false, showProgress = true, examMode = false }: {
  questions: Question[];
  onFinish: (records: AnswerRecord[]) => void;
  retryWrong?: boolean;
  showProgress?: boolean;
  examMode?: boolean;
}) {
  const [queue, setQueue] = useState<Question[]>(questions);
  const [pos, setPos] = useState(0);
  const first = useRef(new Map<string, AnswerRecord>());
  const retried = useRef(new Set<string>());
  const finished = useRef(false);

  const onDone = useCallback(
    (record: AnswerRecord) => {
      const id = record.question.id;
      if (!first.current.has(id)) first.current.set(id, record);

      let next = queue;
      if (retryWrong && !record.correct && !retried.current.has(id)) {
        retried.current.add(id);
        next = [...queue, record.question];
        setQueue(next);
      }
      if (pos + 1 < next.length) {
        setPos(pos + 1);
      } else if (!finished.current) {
        finished.current = true;
        onFinish(questions.map((q) => first.current.get(q.id)).filter((r): r is AnswerRecord => Boolean(r)));
      }
    },
    [queue, pos, retryWrong, onFinish, questions],
  );

  const q = queue[pos];
  if (!q) return null;
  const answeredCount = first.current.size;

  return (
    <div className="flex flex-1 flex-col">
      {showProgress && (
        <div className="mb-5 flex items-center gap-3">
          <ProgressBar value={answeredCount / questions.length} className="flex-1" label="Quiz progress" />
          <span className="text-sm font-semibold tabular-nums text-ink-400">
            {pos >= questions.length ? 'Retry' : `${Math.min(pos + 1, questions.length)} / ${questions.length}`}
          </span>
        </div>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${pos}-${q.id}`}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.18 }}
          className="flex flex-1 flex-col"
        >
          <QuestionView question={q} onDone={onDone} examMode={examMode} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** Percentage of correct first answers. */
export function scoreOf(records: AnswerRecord[]): number {
  if (!records.length) return 0;
  return Math.round((records.filter((r) => r.correct).length / records.length) * 100);
}
