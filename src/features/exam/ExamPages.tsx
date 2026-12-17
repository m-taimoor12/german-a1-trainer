import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CircleCheck, Lock, Timer, Trophy } from 'lucide-react';
import { units } from '@/content';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { dateKey, daysBetween, formatLongDate } from '@/lib/dates';
import { EXAM_PASS, isFinalExamOpen } from '@/lib/progression';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ProgressRing } from '@/components/ui/Progress';
import { FocusLayout } from '@/features/quiz/FocusLayout';
import { QuizPlayer } from '@/features/quiz/QuizPlayer';
import { QuizResults } from '@/features/quiz/QuizResults';
import type { AnswerRecord } from '@/features/quiz/types';
import { buildPaper, POINTS_PER_SECTION, SECTIONS, toSection, type SectionId } from './paper';
import { SpeakingFeedback, SpeakingSection, WritingFeedback, WritingSection, type SpeakingReview, type WritingReview } from './OpenSections';
import { ExamTips } from './ExamTips';
import { cn } from '@/lib/utils';

/* ======================= Exam hub ======================= */

export function ExamPage() {
  const tests = useProgress((s) => s.unitTests);
  const exam = useProgress((s) => s.exam);
  const { unlockAll, examDate } = useSettings();
  const open = isFinalExamOpen(tests, unlockAll);
  const passed = exam.levelsPassed.includes('A1');
  const testsPassed = units.filter((u) => tests[u.id]?.passed).length;
  const days = daysBetween(dateKey(), examDate);
  const recent = [...exam.attempts].reverse().slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Prüfungstraining" title="A1 exam trainer" description={`Practise every part of the Goethe A1 exam. Your real exam: ${formatLongDate(examDate)}${days > 0 ? ` (${days} days)` : ''}.`} />

      {/* Final exam card */}
      <section className={cn('overflow-hidden rounded-[var(--radius-card)] p-6 shadow-[var(--shadow-lift)]', open ? 'bg-ink-900 text-paper dark:bg-ink-800' : 'card')}>
        <div className="flex flex-wrap items-center gap-5">
          <ProgressRing value={passed ? 1 : testsPassed / units.length} size={92} stroke={8} trackClass={open ? 'stroke-white/10' : undefined} barClass={passed ? 'stroke-das' : 'stroke-gold-500'} label="Unit tests passed">
            <span className="text-2xl">{passed ? '🏆' : open ? '🎓' : '🔒'}</span>
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <p className={cn('text-xs font-semibold uppercase tracking-[0.16em]', open ? 'text-gold-300' : 'text-ink-400')}>Final exam · unlocks Level A2</p>
            <h2 className="mt-1 text-3xl font-semibold">A1 Abschlussprüfung</h2>
            <p className={cn('mt-1 text-sm', open ? 'text-ink-200' : 'text-ink-500 dark:text-ink-300')}>
              {passed ? 'Passed! Level A2 is unlocked. You can still take it again for practice.'
                : open ? `All 4 parts, about 75 minutes. Pass mark ${EXAM_PASS} of 100. A new paper every attempt.`
                : `Opens when all ${units.length} unit tests are passed (${testsPassed}/${units.length}). Until then, practise each part below.`}
            </p>
          </div>
          {open ? (
            <ButtonLink to="/exam/run?mode=full" variant="gold" size="lg">Start exam <ArrowRight size={18} /></ButtonLink>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-400"><Lock size={16} /> Locked</span>
          )}
        </div>
      </section>

      {/* Practice by section */}
      <section>
        <h2 className="mb-3 text-xl font-semibold">Practise one part</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SECTIONS.map((s) => {
            const scores = exam.attempts.filter((a) => a.sections[s.id] !== undefined).map((a) => a.sections[s.id]);
            const best = scores.length ? Math.max(...scores) : null;
            return (
              <Link key={s.id} to={`/exam/run?mode=practice&section=${s.id}`} className="card group flex gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold-500/12 text-2xl" aria-hidden>{s.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold">{s.title} <span className="text-base font-normal text-ink-400">· {s.en}</span></p>
                  <p className="text-sm text-ink-500 dark:text-ink-300">{s.about}</p>
                  <p className="mt-1.5 text-xs text-ink-400">
                    {s.minutes ? `${s.minutes} min · ` : ''}{best !== null ? `best ${best}/${POINTS_PER_SECTION}` : 'not tried yet'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <ExamTips />

      {recent.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold">Recent attempts</h2>
          <ul className="space-y-2">
            {recent.map((a, i) => (
              <li key={i} className="card flex items-center gap-3 p-3.5 text-sm">
                {a.passed ? <CircleCheck size={18} className="text-das" /> : <Timer size={18} className="text-ink-400" />}
                <span className="font-semibold">{a.mode === 'full' ? 'Full exam' : `Practice · ${Object.keys(a.sections).map((k) => SECTIONS.find((s) => s.id === k)?.title).join(', ')}`}</span>
                <span className="text-ink-400">{formatLongDate(a.date)}</span>
                <span className={cn('ml-auto font-semibold tabular-nums', a.passed ? 'text-das' : 'text-ink-600 dark:text-ink-200')}>{a.score}{a.mode === 'full' ? '/100' : '%'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ======================= Runner ======================= */

interface SectionResult {
  points: number;
  records?: AnswerRecord[];
  writing?: WritingReview;
  speaking?: SpeakingReview;
}

function SectionTimer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes * 60);
  useEffect(() => {
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold tabular-nums', left === 0 ? 'bg-die/12 text-die' : left < 120 ? 'bg-gold-500/15 text-gold-600' : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-200')}>
      <Timer size={14} /> {left === 0 ? "Time's up: finish now" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
    </span>
  );
}

/** Runs the full exam (all 4 parts) or one practice part, then shows results with every answer. */
export function ExamRunPage() {
  const [params] = useSearchParams();
  const mode = params.get('mode') === 'full' ? 'full' : 'practice';
  const only = params.get('section') as SectionId | null;
  const state = useProgress();
  const unlockAll = useSettings((s) => s.unlockAll);
  const sections = useMemo<SectionId[]>(() => (mode === 'full' ? SECTIONS.map((s) => s.id) : only && SECTIONS.some((s) => s.id === only) ? [only] : []), [mode, only]);

  // After a failed full exam, avoid that paper's items
  const lastFailed = state.exam.attempts.length && !state.exam.attempts[state.exam.attempts.length - 1].passed ? state.exam.lastIds : [];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const paper = useMemo(() => buildPaper(lastFailed), []);
  const [idx, setIdx] = useState(-1); // -1 = intro
  const [results, setResults] = useState<Partial<Record<SectionId, SectionResult>>>({});
  const [xp, setXp] = useState(0);
  const saved = useRef(false);

  if (sections.length === 0) return <Navigate to="/exam" replace />;
  if (mode === 'full' && !isFinalExamOpen(state.unitTests, unlockAll)) return <Navigate to="/exam" replace />;

  const current = sections[idx];
  const meta = SECTIONS.find((s) => s.id === current);
  const finished = idx >= sections.length;

  const done = (id: SectionId, r: SectionResult) => {
    const next = { ...results, [id]: r };
    setResults(next);
    if (idx + 1 >= sections.length && !saved.current) {
      saved.current = true;
      const total = sections.reduce((a, s) => a + (next[s]?.points ?? 0), 0);
      const score = mode === 'full' ? total : Math.round((total / (POINTS_PER_SECTION * sections.length)) * 100);
      const passed = mode === 'full' && total >= EXAM_PASS;
      const sectionScores = Object.fromEntries(sections.map((s) => [s, next[s]?.points ?? 0]));
      setXp(state.recordExam({ date: dateKey(), score, passed, sections: sectionScores, mode }, paper.ids, 'A1'));
      const answers = Object.values(next).flatMap((x) => x?.records ?? []);
      state.recordAnswers(answers.map((a) => ({ wordId: a.question.word?.id, correct: a.correct })));
    }
    setIdx(idx + 1);
    window.scrollTo(0, 0);
  };

  const totalPoints = sections.reduce((a, s) => a + (results[s]?.points ?? 0), 0);
  const maxPoints = POINTS_PER_SECTION * sections.length;
  const passedFull = mode === 'full' && totalPoints >= EXAM_PASS;

  return (
    <FocusLayout
      title={mode === 'full' ? 'A1 Abschlussprüfung' : `Practice · ${meta?.title ?? SECTIONS.find((s) => s.id === sections[0])?.title}`}
      closeTo="/exam"
      right={!finished && meta?.minutes ? <SectionTimer key={current} minutes={meta.minutes} /> : undefined}
    >
      {idx === -1 && (
        <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
          <div className="grid h-24 w-24 place-items-center rounded-full bg-gold-500/15 text-5xl" aria-hidden>{mode === 'full' ? '🎓' : SECTIONS.find((s) => s.id === sections[0])?.emoji}</div>
          <h1 className="mt-5 text-3xl font-semibold">{mode === 'full' ? 'Goethe A1 · full exam' : `${SECTIONS.find((s) => s.id === sections[0])?.title} practice`}</h1>
          <ul className="mt-4 space-y-2 text-left text-ink-600 dark:text-ink-200">
            {sections.map((id) => {
              const s = SECTIONS.find((x) => x.id === id)!;
              return <li key={id} className="flex gap-2"><span>{s.emoji}</span><span><strong>{s.title}</strong> · {s.about}</span></li>;
            })}
          </ul>
          <p className="mt-4 text-sm text-ink-400">
            {mode === 'full' ? `Each part gives up to 25 points. You pass with ${EXAM_PASS}/100. No hints until the end.` : 'Up to 25 points. Results with every answer at the end.'}
          </p>
          <Button variant="gold" size="lg" className="mt-8" onClick={() => setIdx(0)}>Start <ArrowRight size={18} /></Button>
        </div>
      )}

      {!finished && idx >= 0 && (
        <>
          <p className="mb-4 text-sm font-semibold text-ink-400">Part {idx + 1} of {sections.length} · {meta?.emoji} {meta?.title} ({meta?.en})</p>
          {current === 'hoeren' && <QuizPlayer key="h" questions={paper.hoeren} examMode onFinish={(records) => done('hoeren', { points: toSection(records.filter((r) => r.correct).length, records.length), records })} />}
          {current === 'lesen' && <QuizPlayer key="l" questions={paper.lesen} examMode onFinish={(records) => done('lesen', { points: toSection(records.filter((r) => r.correct).length, records.length), records })} />}
          {current === 'schreiben' && <WritingSection form={paper.form} email={paper.email} onDone={(points, writing) => done('schreiben', { points, writing })} />}
          {current === 'sprechen' && <SpeakingSection qCards={paper.questionCards} rCards={paper.requestCards} onDone={(points, speaking) => done('sprechen', { points, speaking })} />}
        </>
      )}

      {finished && (
        <div className="space-y-6 pb-6">
          <div className="flex flex-col items-center text-center">
            <ProgressRing value={totalPoints / maxPoints} size={150} stroke={12} barClass={mode === 'full' ? (passedFull ? 'stroke-das' : 'stroke-gold-500') : 'stroke-gold-500'} label="Exam score">
              <span className="font-display text-4xl font-semibold tabular-nums">{totalPoints}<span className="text-lg text-ink-400">/{maxPoints}</span></span>
            </ProgressRing>
            <h2 className="mt-5 text-3xl font-semibold">
              {mode === 'full' ? (passedFull ? 'Bestanden! 🎉 You passed A1' : 'Noch nicht bestanden') : 'Practice complete'}
            </h2>
            <p className="mt-1 text-ink-500 dark:text-ink-300">
              {mode === 'full'
                ? passedFull ? 'Level A2 is now unlocked. Herzlichen Glückwunsch!' : `You need ${EXAM_PASS} points. Study your mistakes below; your next try is a new paper.`
                : 'See every answer below.'}
            </p>
            {xp > 0 && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold-500/12 px-3.5 py-1.5 font-semibold text-gold-600"><Trophy size={16} /> +{xp} XP</p>}
            <div className="mt-5 grid w-full max-w-lg grid-cols-2 gap-2 sm:grid-cols-4">
              {sections.map((id) => {
                const s = SECTIONS.find((x) => x.id === id)!;
                const p = results[id]?.points ?? 0;
                return (
                  <div key={id} className="rounded-2xl bg-ink-50 p-3 dark:bg-ink-800/60">
                    <p className="text-xl" aria-hidden>{s.emoji}</p>
                    <p className="text-xs font-semibold text-ink-400">{s.title}</p>
                    <p className={cn('font-display text-xl font-semibold tabular-nums', p >= 15 ? 'text-das' : 'text-gold-600')}>{p}/25</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex w-full max-w-sm flex-col gap-2.5">
              <ButtonLink to="/exam" size="lg" block>Back to the exam trainer</ButtonLink>
            </div>
          </div>

          {sections.map((id) => {
            const r = results[id];
            const s = SECTIONS.find((x) => x.id === id)!;
            if (!r) return null;
            return (
              <section key={id}>
                <h3 className="mb-3 text-2xl font-semibold">{s.emoji} {s.title}: review</h3>
                {r.records && <QuizResults records={r.records} score={Math.round((r.records.filter((x) => x.correct).length / Math.max(r.records.length, 1)) * 100)} title=" " subtitle={`${r.points}/25 points`} />}
                {r.writing && <WritingFeedback review={r.writing} />}
                {r.speaking && <SpeakingFeedback review={r.speaking} />}
              </section>
            );
          })}
        </div>
      )}
    </FocusLayout>
  );
}
