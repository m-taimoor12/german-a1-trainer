import { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Check, RotateCcw } from 'lucide-react';
import { findLesson, units } from '@/content';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { dateKey, formatLongDate } from '@/lib/dates';
import { buildStudyPlan } from '@/lib/studyPlan';
import type { GrammarBlock } from '@/types/content';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { Button, ButtonLink } from '@/components/ui/Button';
import { GrammarView } from '@/features/grammar/GrammarView';
import { buildQuiz } from '@/features/quiz/build';
import { weakWords } from '@/features/quiz/pickers';
import { QuizPlayer, scoreOf } from '@/features/quiz/QuizPlayer';
import { QuizResults } from '@/features/quiz/QuizResults';
import { FocusLayout } from '@/features/quiz/FocusLayout';
import type { AnswerRecord } from '@/features/quiz/types';
import { cn } from '@/lib/utils';

/* ======================= Practice hub ======================= */

export function PracticePage() {
  const s = useProgress();
  const today = dateKey();
  const weak = weakWords(s).length;
  const tiles = [
    { to: '/quiz/daily', emoji: '🗓️', title: 'Daily quiz', body: s.dailyQuiz[today] !== undefined ? `Done today: ${s.dailyQuiz[today]}% ✓` : '12 mixed questions from your words', hot: s.dailyQuiz[today] === undefined },
    { to: '/quiz/weak', emoji: '🎯', title: 'Weak words', body: weak ? `${weak} words you often get wrong` : 'Nothing weak yet. Great!' },
    { to: '/games', emoji: '🎮', title: 'Games', body: '7 games: articles, memory, numbers, clock …' },
    { to: '/exam', emoji: '🎓', title: 'Exam trainer', body: 'Hören, Lesen, Schreiben, Sprechen + final exam' },
    { to: '/practice/dialogues', emoji: '💬', title: 'Dialogues', body: 'Role-play real situations' },
    { to: '/practice/stories', emoji: '📚', title: 'Stories', body: 'Read with tap-to-translate' },
    { to: '/practice/sounds', emoji: '👄', title: 'Tricky sounds', body: 'ü, ö, ch, r, z … with listening drills' },
    { to: '/topics', emoji: '🧩', title: 'Topics', body: 'Family, numbers, days, weather, time …' },
    { to: '/grammar', emoji: '📐', title: 'Grammar', body: 'Cheat sheet and every grammar lesson' },
    { to: '/plan', emoji: '📅', title: 'Study plan', body: 'Day by day until your exam' },
  ];
  return (
    <div>
      <PageHeader eyebrow="Üben" title="Practice" description="Many ways to learn: quizzes, games, speaking, reading and exam training." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className={cn('card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]', t.hot && 'ring-2 ring-gold-500')}>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold-500/12 text-2xl" aria-hidden>{t.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold">{t.title}</p>
              <p className="text-sm text-ink-500 dark:text-ink-300">{t.body}</p>
            </div>
            <ArrowRight size={18} className="text-ink-300 transition group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ======================= Weak words quiz ======================= */

export function WeakQuizPage() {
  const s = useProgress();
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<AnswerRecord[] | null>(null);
  const finished = useRef(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const words = useMemo(() => weakWords(s, 12), [round]);
  const questions = useMemo(() => buildQuiz({ words, count: Math.min(12, words.length + 1), withMatch: words.length >= 4 }), [words]);

  return (
    <FocusLayout title="🎯 Weak words" closeTo="/practice">
      {words.length === 0 ? (
        <EmptyState icon="🌟" title="No weak words!" body="Words you answer wrong in quizzes and tests collect here so you can practise them." action={<ButtonLink to="/quiz/daily">Take the daily quiz</ButtonLink>} />
      ) : !result ? (
        <QuizPlayer key={round} questions={questions} retryWrong onFinish={(r) => {
          if (finished.current) return;
          finished.current = true;
          s.recordAnswers(r.map((x) => ({ wordId: x.question.word?.id, correct: x.correct })));
          setResult(r);
        }} />
      ) : (
        <QuizResults records={result} score={scoreOf(result)}>
          <Button size="lg" block onClick={() => { finished.current = false; setResult(null); setRound((x) => x + 1); }}><RotateCcw size={17} /> Again</Button>
          <ButtonLink to="/practice" variant="secondary" block>Back to practice</ButtonLink>
        </QuizResults>
      )}
    </FocusLayout>
  );
}

/* ======================= Study plan ======================= */

export function StudyPlanPage() {
  const s = useProgress();
  const examDate = useSettings((x) => x.examDate);
  const today = dateKey();
  const plan = useMemo(() => buildStudyPlan({
    today,
    examDate,
    lessonsDone: new Set(Object.keys(s.lessons)),
    testsPassed: new Set(Object.keys(s.unitTests).filter((k) => s.unitTests[k].passed)),
  }), [today, examDate, s.lessons, s.unitTests]);

  const isDone = (kind: string, id: string, date: string) =>
    kind === 'lesson' ? Boolean(s.lessons[id]) :
    kind === 'test' ? Boolean(s.unitTests[id]?.passed) :
    kind === 'quiz' ? s.dailyQuiz[date] !== undefined :
    s.exam.attempts.some((a) => a.date === date);

  return (
    <div>
      <PageHeader eyebrow="Lernplan" title="Your study plan" description={`Everything left in A1, spread over the days until ${formatLongDate(examDate)}. The last days are for mock exams. It updates as you learn.`} />
      {plan.length === 0 ? (
        <EmptyState icon={<CalendarDays size={44} className="text-gold-500" />} title="No days left before the exam date" body="Change the exam date in Settings to get a new plan." action={<ButtonLink to="/settings">Settings</ButtonLink>} />
      ) : (
        <ol className="space-y-3">
          {plan.map((day, i) => {
            const isToday = day.date === today;
            return (
              <li key={day.date} className={cn('card p-4 sm:p-5', isToday && 'ring-2 ring-gold-500')}>
                <p className="mb-2 flex items-center gap-2 font-semibold">
                  <span className={cn('rounded-full px-2.5 py-0.5 text-xs', isToday ? 'bg-gold-500 text-ink-950' : 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300')}>{isToday ? 'Today' : `Day ${i + 1}`}</span>
                  {formatLongDate(day.date)}
                </p>
                <ul className="space-y-1.5">
                  {day.items.map((it) => {
                    const done = isDone(it.kind, it.id, day.date);
                    return (
                      <li key={it.id + day.date}>
                        <Link to={it.href} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-ink-50 dark:hover:bg-ink-800">
                          <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-md border', done ? 'border-das bg-das text-white' : 'border-ink-300')}>{done && <Check size={13} />}</span>
                          <span className={cn('text-sm', done && 'text-ink-400 line-through')}>{it.kind === 'test' ? '📝 ' : it.kind === 'mock' ? '🎓 ' : it.kind === 'quiz' ? '🗓️ ' : '📘 '}{it.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

/* ======================= Grammar reference ======================= */

const CHEAT_SHEET: GrammarBlock[] = [
  {
    type: 'table', title: 'Articles in 3 cases',
    headers: ['Case', 'der (m)', 'die (f)', 'das (n)', 'plural'],
    rows: [
      ['Nominative (subject)', 'der / ein', 'die / eine', 'das / ein', 'die / –'],
      ['Accusative (object)', 'den / einen', 'die / eine', 'das / ein', 'die / –'],
      ['Dative (mit, zu, in …)', 'dem / einem', 'der / einer', 'dem / einem', 'den / –'],
    ],
    accentColumn: 1,
  },
  {
    type: 'table', title: 'Personal pronouns',
    headers: ['Nominative', 'Accusative', 'Dative', 'English'],
    rows: [
      ['ich', 'mich', 'mir', 'I / me'], ['du', 'dich', 'dir', 'you'], ['er', 'ihn', 'ihm', 'he / him'],
      ['sie', 'sie', 'ihr', 'she / her'], ['es', 'es', 'ihm', 'it'], ['wir', 'uns', 'uns', 'we / us'],
      ['ihr', 'euch', 'euch', 'you all'], ['sie / Sie', 'sie / Sie', 'ihnen / Ihnen', 'they / you'],
    ],
    accentColumn: 0,
  },
  { type: 'rule', body: 'Word order: the verb is **always in position 2** (*Heute* **lerne** *ich*). Yes/no questions start with the verb (**Hast** du Zeit?). Modal + infinitive at the end (Ich **kann** gut **schwimmen**). Separable prefix at the end (Ich **stehe** um 7 **auf**).' },
  {
    type: 'table', title: 'Present tense endings (regular verbs: lernen)',
    headers: ['Pronoun', 'Ending', 'Example'],
    rows: [['ich', '-e', 'lerne'], ['du', '-st', 'lernst'], ['er/sie/es', '-t', 'lernt'], ['wir', '-en', 'lernen'], ['ihr', '-t', 'lernt'], ['sie/Sie', '-en', 'lernen']],
    speakColumn: 2, accentColumn: 1,
  },
];

export function GrammarRefPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Grammatik" title="Grammar reference" description="A one-page cheat sheet and every grammar lesson of A1 to reread anytime." />
      <section className="card p-5 sm:p-6">
        <h2 className="mb-4 text-2xl font-semibold">📌 A1 cheat sheet</h2>
        <GrammarView blocks={CHEAT_SHEET} />
      </section>
      <section>
        <h2 className="mb-3 text-xl font-semibold">All grammar lessons</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {units.flatMap((u) => u.lessons.filter((l) => l.kind === 'grammar').map((l) => (
            <Link key={l.id} to={`/grammar/${l.id}`} className="card flex items-center gap-3 p-4 transition hover:-translate-y-0.5">
              <span className="text-2xl" aria-hidden>{u.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{l.title}</p>
                <p className="truncate text-sm text-ink-500 dark:text-ink-300">Unit {u.number} · {l.subtitle}</p>
              </div>
              <ArrowRight size={16} className="text-ink-300" />
            </Link>
          )))}
        </div>
      </section>
    </div>
  );
}

export function GrammarReadPage() {
  const { lessonId = '' } = useParams();
  const found = findLesson(lessonId);
  if (!found || found.lesson.kind !== 'grammar') return <Navigate to="/grammar" replace />;
  const { lesson, unit } = found;
  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/grammar" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper"><ArrowLeft size={16} /> Grammar</Link>
      <p className="eyebrow mb-2">Unit {unit.number} · {lesson.subtitle}</p>
      <h1 className="mb-6 text-4xl font-semibold">{lesson.title}</h1>
      <GrammarView blocks={lesson.blocks} />
      <ButtonLink to={`/lesson/${lesson.id}`} variant="gold" size="lg" block className="mt-8">Practise this lesson <ArrowRight size={18} /></ButtonLink>
    </div>
  );
}
