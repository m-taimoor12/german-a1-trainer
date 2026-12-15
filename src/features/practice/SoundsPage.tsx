import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Ear } from 'lucide-react';
import { sounds } from '@/content/sounds';
import { useProgress } from '@/store/progress';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { RichText } from '@/components/ui/RichText';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { PronounceCheck } from '@/components/learning/PronounceCheck';
import { QuizPlayer, scoreOf } from '@/features/quiz/QuizPlayer';
import { QuizResults } from '@/features/quiz/QuizResults';
import type { AnswerRecord, Question } from '@/features/quiz/types';
import type { Word } from '@/types/content';
import { shuffle } from '@/lib/utils';

/** All tricky sounds. */
export function SoundsPage() {
  const done = useProgress((s) => s.done);
  return (
    <div>
      <Link to="/practice" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper"><ArrowLeft size={16} /> Practice</Link>
      <PageHeader eyebrow="Aussprache" title="Tricky sounds" description="The German sounds that English and Urdu speakers find hardest: how to make them, examples, and 'which word do you hear?' drills." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {sounds.map((s) => (
          <Link key={s.id} to={`/practice/sounds/${s.id}`} className="card flex flex-col items-center p-5 text-center transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
            <span lang="de" className="font-display text-3xl font-bold">{s.sound}</span>
            <span className="mt-2 text-sm text-ink-500 dark:text-ink-300">{s.title.split(':')[1]?.trim() ?? s.title}</span>
            {done[`sound:${s.id}`] && <span className="mt-2 text-xs font-semibold text-das">✓ practised</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** One sound: how to make it, examples with mic check, and a listening drill. */
export function SoundDetailPage() {
  const { soundId = '' } = useParams();
  const idx = sounds.findIndex((s) => s.id === soundId);
  const sound = sounds[idx];
  const markDone = useProgress((s) => s.markDone);
  const [drill, setDrill] = useState<'off' | 'on' | 'done'>('off');
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [round, setRound] = useState(0);

  const questions = useMemo<Question[]>(() => {
    if (!sound) return [];
    // Each pair twice, once for each word, in random order
    return shuffle(sound.pairs.flatMap((p, i) => [p.a, p.b].map((target, j) => ({
      id: `sound:${sound.id}:${i}:${j}`,
      type: 'choice' as const,
      instruction: 'Which word do you hear?',
      audio: target.de,
      autoPlay: true,
      listenOnly: true,
      options: [p.a.de, p.b.de],
      answer: j,
      optionsLang: 'de' as const,
      explanation: `${p.a.de} = ${p.a.en} · ${p.b.de} = ${p.b.en}`,
    }))));
  }, [sound, round]);

  if (!sound) return <Navigate to="/practice/sounds" replace />;
  const next = sounds[idx + 1];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/practice/sounds" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper"><ArrowLeft size={16} /> All sounds</Link>
      <header className="card p-6">
        <p lang="de" className="font-display text-5xl font-bold">{sound.sound}</p>
        <h1 className="mt-2 text-2xl font-semibold">{sound.title}</h1>
        <ol className="mt-4 space-y-2">
          {sound.how.map((h, i) => (
            <li key={i} className="flex gap-3 text-ink-600 dark:text-ink-200">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-500/20 text-xs font-bold text-gold-600">{i + 1}</span>
              <span><RichText text={h} /></span>
            </li>
          ))}
        </ol>
      </header>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Listen and repeat</h2>
        <ul className="space-y-2">
          {sound.examples.map((ex, i) => {
            const word: Word = { id: `snd-${sound.id}-${i}`, de: ex.de, en: ex.en, kind: 'other' };
            return (
              <li key={ex.de} className="card flex flex-wrap items-center gap-3 p-3.5">
                <div className="min-w-0 flex-1">
                  <p lang="de" className="font-display text-xl font-semibold">{ex.de}</p>
                  <p className="text-sm text-ink-500">{ex.en}</p>
                </div>
                <SpeakButton text={ex.de} size="sm" withSlow />
                <PronounceCheck word={word} compact />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card p-5">
        <h2 className="mb-1 flex items-center gap-2 text-xl font-semibold"><Ear size={20} className="text-gold-500" /> Which word do you hear?</h2>
        <p className="mb-4 text-sm text-ink-500 dark:text-ink-300">Pairs of words that differ only in this sound. Train your ear!</p>
        {drill === 'off' && <Button variant="gold" onClick={() => setDrill('on')}>Start listening drill ({questions.length})</Button>}
        {drill === 'on' && (
          <QuizPlayer key={round} questions={questions} onFinish={(r) => { setRecords(r); setDrill('done'); markDone(`sound:${sound.id}`, 5); }} />
        )}
        {drill === 'done' && (
          <QuizResults records={records} score={scoreOf(records)}>
            <Button onClick={() => { setRound((x) => x + 1); setDrill('on'); }}>Again</Button>
          </QuizResults>
        )}
      </section>

      {next && (
        <Link to={`/practice/sounds/${next.id}`} className="flex items-center justify-end gap-2 font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-paper">
          Next sound: <span lang="de" className="font-display text-xl">{next.sound}</span> <ArrowRight size={18} />
        </Link>
      )}
    </div>
  );
}
