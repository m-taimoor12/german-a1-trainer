import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Play, Square } from 'lucide-react';
import { stories } from '@/content/stories';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { speak, stopSpeaking } from '@/lib/speech';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { QuizPlayer, scoreOf } from '@/features/quiz/QuizPlayer';
import { QuizResults } from '@/features/quiz/QuizResults';
import type { AnswerRecord, Question } from '@/features/quiz/types';
import { cn } from '@/lib/utils';

/** List of short reading stories. */
export function StoriesPage() {
  const done = useProgress((s) => s.done);
  return (
    <div>
      <Link to="/practice" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper"><ArrowLeft size={16} /> Practice</Link>
      <PageHeader eyebrow="Lesen" title="Stories" description="Short A1 texts. Tap any underlined word for its meaning, listen sentence by sentence, then answer three questions." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {stories.map((s) => (
          <Link key={s.id} to={`/practice/stories/${s.id}`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold-500/12 text-3xl" aria-hidden>{s.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold">{s.title}</p>
              <p className="text-sm text-ink-500 dark:text-ink-300">{s.titleEn} · Unit {s.unit}</p>
            </div>
            {done[`story:${s.id}`] && <span className="text-sm font-semibold text-das">✓</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Tap-to-translate reader + comprehension check. */
export function StoryReadPage() {
  const { storyId = '' } = useParams();
  const story = stories.find((s) => s.id === storyId);
  const rate = useSettings((s) => s.rate);
  const voiceURI = useSettings((s) => s.voiceURI);
  const markDone = useProgress((s) => s.markDone);
  const [gloss, setGloss] = useState<{ word: string; en: string } | null>(null);
  const [showEn, setShowEn] = useState<Record<number, boolean>>({});
  const [reading, setReading] = useState<number | null>(null);
  const [quiz, setQuiz] = useState<'off' | 'on' | 'done'>('off');
  const [records, setRecords] = useState<AnswerRecord[]>([]);

  const questions = useMemo<Question[]>(() => (story ? story.questions.map((q, i) => ({
    id: `story:${story.id}:${i}`,
    type: 'truefalse' as const,
    instruction: 'Richtig oder falsch?',
    statement: q.statement,
    answer: q.answer,
  })) : []), [story]);

  if (!story) return <Navigate to="/practice/stories" replace />;

  const readAll = () => {
    if (reading !== null) { stopSpeaking(); setReading(null); return; }
    const go = (i: number) => {
      if (i >= story.sentences.length) { setReading(null); return; }
      setReading(i);
      speak(story.sentences[i].de, { rate, voiceURI, onEnd: () => setTimeout(() => go(i + 1), 300) });
    };
    go(0);
  };

  const tokens = (sentence: string) => sentence.split(/(\s+)/).map((tok, i) => {
    const key = tok.toLowerCase().replace(/[.,!?:;„“"–]/g, '');
    const meaning = story.glossary[key];
    if (!meaning) return <span key={i}>{tok}</span>;
    return (
      <button
        key={i}
        type="button"
        onClick={() => { setGloss({ word: tok.replace(/[.,!?:;„“"]/g, ''), en: meaning }); speak(key, { rate, voiceURI }); }}
        className="rounded underline decoration-gold-500 decoration-2 underline-offset-4 hover:bg-gold-500/15"
      >
        {tok}
      </button>
    );
  });

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link to="/practice/stories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper"><ArrowLeft size={16} /> All stories</Link>
      <header className="flex items-center gap-3">
        <span className="text-4xl" aria-hidden>{story.emoji}</span>
        <div>
          <h1 className="text-3xl font-semibold">{story.title}</h1>
          <p className="text-ink-500 dark:text-ink-300">{story.titleEn}</p>
        </div>
      </header>

      <Button size="sm" variant="secondary" onClick={readAll}>{reading !== null ? <><Square size={13} fill="currentColor" /> Stop</> : <><Play size={13} fill="currentColor" /> Read it to me</>}</Button>

      {gloss && (
        <div className="sticky top-16 z-10 flex items-center gap-3 rounded-2xl bg-ink-900 px-4 py-3 text-paper shadow-lg dark:bg-ink-800" role="status">
          <span lang="de" className="font-display text-lg font-semibold">{gloss.word}</span>
          <span className="text-ink-200">= {gloss.en}</span>
          <button type="button" onClick={() => setGloss(null)} className="ml-auto text-sm text-ink-300" aria-label="Close">✕</button>
        </div>
      )}

      <article className="card space-y-1 p-5 text-lg leading-relaxed">
        {story.sentences.map((s, i) => (
          <div key={i} className={cn('flex items-start gap-2 rounded-xl px-2 py-1.5', reading === i && 'bg-gold-500/15')}>
            <div className="min-w-0 flex-1">
              <p lang="de">{tokens(s.de)}</p>
              {showEn[i] && <p className="text-base text-ink-500 dark:text-ink-300">{s.en}</p>}
            </div>
            <button type="button" onClick={() => setShowEn((x) => ({ ...x, [i]: !x[i] }))} className="mt-1 text-ink-300 hover:text-ink-600" aria-label="Show translation">
              {showEn[i] ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
            <SpeakButton text={s.de} size="sm" />
          </div>
        ))}
      </article>

      <section className="card p-5">
        <h2 className="mb-3 text-xl font-semibold">Did you understand?</h2>
        {quiz === 'off' && <Button variant="gold" onClick={() => setQuiz('on')}>Answer {questions.length} questions</Button>}
        {quiz === 'on' && <QuizPlayer questions={questions} onFinish={(r) => { setRecords(r); setQuiz('done'); markDone(`story:${story.id}`, 8); }} />}
        {quiz === 'done' && <QuizResults records={records} score={scoreOf(records)}><Button onClick={() => setQuiz('on')}>Try again</Button></QuizResults>}
      </section>
    </div>
  );
}
