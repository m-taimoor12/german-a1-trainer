import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CircleCheck, CircleX, Ear, Undo2, Volume2 } from 'lucide-react';
import type { AnswerRecord, ChoiceQuestion, MatchQuestion, OrderQuestion, Question, TrueFalseQuestion, TypeQuestion } from './types';
import { checkTyped } from './check';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { WordPicture } from '@/components/learning/WordBits';
import { Button } from '@/components/ui/Button';
import { RichText } from '@/components/ui/RichText';
import { genderStyles } from '@/components/learning/gender';
import { speak, speakScript } from '@/lib/speech';
import { useSettings } from '@/store/settings';
import { cn, shuffle } from '@/lib/utils';

type Verdict = Omit<AnswerRecord, 'question'>;

/**
 * Shows one question of any type. The learner answers, sees feedback,
 * then presses Continue (or Enter); the record is reported exactly once.
 */
export function QuestionView({ question, onDone, examMode = false }: {
  question: Question;
  onDone: (record: AnswerRecord) => void;
  /** Exam mode: no instant right/wrong feedback, just "Next" */
  examMode?: boolean;
}) {
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const sent = useRef(false);

  useEffect(() => {
    setVerdict(null);
    sent.current = false;
  }, [question.id]);

  const finish = useCallback(() => {
    if (!verdict || sent.current) return;
    sent.current = true;
    onDone({ question, ...verdict });
  }, [verdict, onDone, question]);

  // Exam mode: move on straight away
  useEffect(() => {
    if (examMode && verdict) finish();
  }, [examMode, verdict, finish]);

  useEffect(() => {
    if (!verdict || examMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        finish();
      }
    };
    // Wait a tick so the Enter that submitted the answer doesn't also continue
    const t = setTimeout(() => window.addEventListener('keydown', onKey), 50);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [verdict, finish, examMode]);

  const answered = verdict !== null;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1">
        <p className="eyebrow mb-4">{question.instruction}</p>
        {question.passage && <Passage title={question.passageTitle} text={question.passage} />}
        <Prompt question={question} />

        {question.type === 'choice' && <ChoiceBody q={question} answered={answered} onAnswer={setVerdict} />}
        {question.type === 'type' && <TypeBody q={question} answered={answered} onAnswer={setVerdict} />}
        {question.type === 'order' && <OrderBody q={question} answered={answered} onAnswer={setVerdict} />}
        {question.type === 'match' && <MatchBody q={question} answered={answered} onAnswer={setVerdict} />}
        {question.type === 'truefalse' && <TrueFalseBody q={question} answered={answered} onAnswer={setVerdict} />}
      </div>

      {answered && !examMode && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn('mt-6 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center', verdict.correct ? 'bg-das/12' : 'bg-die/10')}
          role="status"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            {verdict.correct ? <CircleCheck className="mt-0.5 shrink-0 text-das" /> : <CircleX className="mt-0.5 shrink-0 text-die" />}
            <div className="min-w-0 space-y-0.5">
              <p className={cn('font-semibold', verdict.correct ? 'text-das' : 'text-die')}>{verdict.correct ? 'Richtig! Well done.' : 'Not quite.'}</p>
              {!verdict.correct && (
                <p className="text-sm text-ink-600 dark:text-ink-200">
                  Correct answer: <span lang="de" className="font-semibold">{verdict.expected}</span>
                </p>
              )}
              {verdict.note && <p className="text-sm text-ink-600 dark:text-ink-200">{verdict.note}</p>}
              {question.explanation && <p className="text-sm text-ink-500 dark:text-ink-300"><RichText text={question.explanation} /></p>}
            </div>
          </div>
          <Button variant={verdict.correct ? 'primary' : 'danger'} onClick={finish} autoFocus>Continue</Button>
        </motion.div>
      )}
    </div>
  );
}

/* ---------------- shared parts ---------------- */

function Passage({ title, text }: { title?: string; text: string }) {
  return (
    <div className="mb-5 rounded-2xl border border-ink-100 bg-white p-4 text-[0.95rem] leading-relaxed shadow-sm dark:border-ink-800 dark:bg-ink-900">
      {title && <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-400">{title}</p>}
      <p lang="de" className="whitespace-pre-line">{text}</p>
    </div>
  );
}

/** Audio button that can only be played a limited number of times (exam listening). */
function LimitedAudio({ text, max, script }: { text: string; max: number; script?: { text: string; pitch?: number }[] }) {
  const rate = useSettings((s) => s.rate);
  const voiceURI = useSettings((s) => s.voiceURI);
  const [plays, setPlays] = useState(0);
  const left = max - plays;
  return (
    <button
      type="button"
      disabled={left <= 0}
      onClick={() => {
        setPlays((p) => p + 1);
        if (script) speakScript(script, { rate, voiceURI });
        else speak(text, { rate, voiceURI });
      }}
      className="inline-flex h-12 items-center gap-2 rounded-2xl bg-ink-900 px-5 font-semibold text-paper disabled:opacity-40 dark:bg-paper dark:text-ink-900"
    >
      <Volume2 size={20} /> {left > 0 ? `Play (${left} left)` : 'No plays left'}
    </button>
  );
}

function Prompt({ question }: { question: Question }) {
  const showPicture = question.word && !question.listenOnly && question.type !== 'truefalse' && question.id.split(':')[1] !== 'meaning';
  if (question.listenOnly && question.audio) {
    return (
      <div className="mb-7">
        <div className="flex items-center gap-4">
          <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-600"><Ear size={34} /></div>
          {question.maxPlays ? <LimitedAudio text={question.audio} max={question.maxPlays} script={question.script} /> : <SpeakButton text={question.audio} size="lg" withSlow autoPlay={question.autoPlay} />}
        </div>
        {question.prompt && (
          <h2 lang={question.promptLang ?? 'de'} className="mt-5 font-display text-2xl font-semibold leading-tight"><RichText text={question.prompt} /></h2>
        )}
      </div>
    );
  }
  if (!question.prompt && question.type !== 'truefalse') return question.type === 'match' ? null : <div className="mb-4" />;
  return (
    <div className="mb-7 flex items-center gap-4">
      {showPicture && question.word && <WordPicture word={question.word} size="md" />}
      <div className="min-w-0">
        {question.prompt && (
          <h2 lang={question.promptLang ?? 'de'} className="font-display text-2xl font-semibold leading-tight sm:text-3xl">
            <RichText text={question.prompt} />
          </h2>
        )}
        {question.hint && <p className="mt-1.5 text-ink-500 dark:text-ink-300">{question.hint}</p>}
        {question.audio && question.type !== 'order' && (
          <div className="mt-3">
            {question.maxPlays ? <LimitedAudio text={question.audio} max={question.maxPlays} script={question.script} /> : <SpeakButton text={question.audio} size="sm" withSlow autoPlay={question.autoPlay} />}
          </div>
        )}
      </div>
    </div>
  );
}

const optionBase = 'flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[1.02rem] font-medium transition disabled:cursor-default';
const optionIdle = 'border-ink-100 bg-white hover:-translate-y-0.5 hover:border-ink-300 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-600';

/* ---------------- choice ---------------- */

function ChoiceBody({ q, answered, onAnswer }: { q: ChoiceQuestion; answered: boolean; onAnswer: (v: Verdict) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => setPicked(null), [q.id]);

  const pick = useCallback((i: number) => {
    if (answered) return;
    setPicked(i);
    onAnswer({ correct: i === q.answer, given: q.options[i], expected: q.options[q.answer] });
  }, [answered, onAnswer, q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (!answered && n >= 1 && n <= q.options.length) pick(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, pick, q.options.length]);

  return (
    <div className={cn('grid gap-2.5', q.articleButtons ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-2')} role="group" aria-label="Answers">
      {q.options.map((opt, i) => {
        const right = i === q.answer;
        const mine = i === picked;
        const art = q.articleButtons ? (opt as 'der' | 'die' | 'das') : null;
        return (
          <button
            key={`${opt}-${i}`}
            type="button"
            disabled={answered}
            onClick={() => pick(i)}
            lang={q.optionsLang}
            className={cn(
              optionBase,
              !answered && optionIdle,
              answered && right && 'border-das bg-das/10',
              answered && mine && !right && 'border-die bg-die/10',
              answered && !mine && !right && 'border-ink-100 opacity-50 dark:border-ink-800',
              art && 'justify-center font-display text-xl font-semibold',
              art && !answered && genderStyles[art].text,
            )}
          >
            {!art && (
              <kbd className="hidden h-6 w-6 shrink-0 place-items-center rounded-md border border-ink-200 text-xs text-ink-400 sm:grid dark:border-ink-700">{i + 1}</kbd>
            )}
            <span className="min-w-0">{opt}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- type ---------------- */

function TypeBody({ q, answered, onAnswer }: { q: TypeQuestion; answered: boolean; onAnswer: (v: Verdict) => void }) {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setText('');
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [q.id]);

  const submit = () => {
    if (answered || !text.trim()) return;
    const r = checkTyped(text, q.answer, q.accept);
    onAnswer({ correct: r.correct, given: text.trim(), expected: q.answer, note: r.note });
  };

  // Umlaut keys for keyboards without them
  const insert = (ch: string) => {
    setText((t) => t + ch);
    inputRef.current?.focus();
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        disabled={answered}
        lang="de"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        placeholder={q.placeholder ?? 'Type your answer…'}
        aria-label="Your answer"
        className="h-14 w-full rounded-2xl border-2 border-ink-200 bg-white px-4 text-lg font-medium outline-none focus:border-gold-500 disabled:opacity-70 dark:border-ink-700 dark:bg-ink-900"
      />
      <div className="flex flex-wrap items-center gap-2">
        {['ä', 'ö', 'ü', 'ß'].map((ch) => (
          <button key={ch} type="button" disabled={answered} onClick={() => insert(ch)} className="h-10 w-10 rounded-xl border border-ink-200 font-semibold hover:bg-ink-50 dark:border-ink-700 dark:hover:bg-ink-800">
            {ch}
          </button>
        ))}
        <Button className="ml-auto" onClick={submit} disabled={answered || !text.trim()}>Check</Button>
      </div>
      <p className="text-xs text-ink-400">Tip: you can type ae, oe, ue, ss instead of ä, ö, ü, ß.</p>
    </div>
  );
}

/* ---------------- order ---------------- */

function OrderBody({ q, answered, onAnswer }: { q: OrderQuestion; answered: boolean; onAnswer: (v: Verdict) => void }) {
  // Tiles keep their index so repeated words work
  const tiles = useMemo(() => {
    let s = shuffle(q.answer.map((t, i) => ({ t, i })));
    // Never start already solved
    if (s.map((x) => x.t).join(' ') === q.answer.join(' ') && s.length > 1) s = [...s.slice(1), s[0]];
    return s;
  }, [q.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [chosen, setChosen] = useState<number[]>([]);
  useEffect(() => setChosen([]), [q.id]);

  const built = chosen.map((i) => tiles.find((x) => x.i === i)!.t);
  const check = () => {
    const given = built.join(' ');
    const expected = q.answer.join(' ');
    onAnswer({ correct: given === expected, given, expected });
    if (q.audio) speak(q.audio);
  };

  return (
    <div className="space-y-4">
      <div className="flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 p-3 dark:border-ink-700" aria-label="Your sentence">
        {built.length === 0 && <span className="text-sm text-ink-400">Tap the words below…</span>}
        {chosen.map((i, pos) => (
          <button
            key={i}
            type="button"
            lang="de"
            disabled={answered}
            onClick={() => setChosen((c) => c.filter((_, p) => p !== pos))}
            className="rounded-xl bg-ink-900 px-3 py-2 font-medium text-paper dark:bg-paper dark:text-ink-900"
          >
            {tiles.find((x) => x.i === i)!.t}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {tiles.map(({ t, i }) => (
          <button
            key={i}
            type="button"
            lang="de"
            disabled={answered || chosen.includes(i)}
            onClick={() => setChosen((c) => [...c, i])}
            className={cn('rounded-xl border-2 border-ink-200 bg-white px-3 py-2 font-medium transition hover:border-gold-500 dark:border-ink-700 dark:bg-ink-900', chosen.includes(i) && 'invisible')}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={() => setChosen([])} disabled={answered || chosen.length === 0}><Undo2 size={16} /> Clear</Button>
        <Button className="ml-auto" onClick={check} disabled={answered || chosen.length !== tiles.length}>Check</Button>
      </div>
    </div>
  );
}

/* ---------------- match ---------------- */

function MatchBody({ q, answered, onAnswer }: { q: MatchQuestion; answered: boolean; onAnswer: (v: Verdict) => void }) {
  const right = useMemo(() => shuffle(q.pairs.map((p) => p.en)), [q.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = useMemo(() => shuffle(q.pairs.map((p) => p.de)), [q.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [sel, setSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const mistakes = useRef(0);

  useEffect(() => {
    setSel(null);
    setMatched([]);
    mistakes.current = 0;
  }, [q.id]);

  const tryMatch = (en: string) => {
    if (!sel || answered) return;
    const pair = q.pairs.find((p) => p.de === sel)!;
    if (pair.en === en) {
      speak(sel);
      const next = [...matched, sel];
      setMatched(next);
      setSel(null);
      if (next.length === q.pairs.length) {
        onAnswer({
          correct: mistakes.current === 0,
          given: mistakes.current === 0 ? 'All pairs matched' : `${mistakes.current} wrong ${mistakes.current === 1 ? 'try' : 'tries'}`,
          expected: q.pairs.map((p) => `${p.de} = ${p.en}`).join(' · '),
        });
      }
    } else {
      mistakes.current += 1;
      setWrong(en);
      setTimeout(() => setWrong(null), 500);
    }
  };

  const enMatched = (en: string) => matched.some((de) => q.pairs.find((p) => p.de === de)!.en === en);

  return (
    <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Match the pairs">
      <div className="space-y-2.5">
        {left.map((de) => (
          <button
            key={de}
            type="button"
            lang="de"
            disabled={matched.includes(de) || answered}
            onClick={() => setSel(de)}
            className={cn(optionBase, 'w-full', matched.includes(de) ? 'border-das bg-das/10 opacity-70' : sel === de ? 'border-gold-500 bg-gold-500/10' : optionIdle)}
          >
            {de}
          </button>
        ))}
      </div>
      <div className="space-y-2.5">
        {right.map((en) => (
          <button
            key={en}
            type="button"
            disabled={enMatched(en) || answered}
            onClick={() => tryMatch(en)}
            className={cn(optionBase, 'w-full', enMatched(en) ? 'border-das bg-das/10 opacity-70' : wrong === en ? 'border-die bg-die/10' : optionIdle)}
          >
            {en}
          </button>
        ))}
      </div>
      <p className="col-span-2 text-xs text-ink-400">Tap a German word, then its English meaning.</p>
    </div>
  );
}

/* ---------------- true / false ---------------- */

function TrueFalseBody({ q, answered, onAnswer }: { q: TrueFalseQuestion; answered: boolean; onAnswer: (v: Verdict) => void }) {
  const [picked, setPicked] = useState<boolean | null>(null);
  useEffect(() => setPicked(null), [q.id]);
  const pick = (v: boolean) => {
    if (answered) return;
    setPicked(v);
    onAnswer({ correct: v === q.answer, given: v ? 'Richtig' : 'Falsch', expected: q.answer ? 'Richtig' : 'Falsch' });
  };
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl bg-ink-50 px-4 py-4 dark:bg-ink-800/60">
        <p lang="de" className="min-w-0 flex-1 font-display text-xl font-semibold"><RichText text={q.statement} /></p>
        {q.audio && !q.maxPlays && <SpeakButton text={q.audio} size="sm" />}
      </div>
      <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Answers">
        {[true, false].map((v) => {
          const right = v === q.answer;
          const mine = v === picked;
          return (
            <button
              key={String(v)}
              type="button"
              disabled={answered}
              onClick={() => pick(v)}
              className={cn(
                optionBase,
                'justify-center font-semibold',
                !answered && optionIdle,
                answered && right && 'border-das bg-das/10',
                answered && mine && !right && 'border-die bg-die/10',
                answered && !mine && !right && 'opacity-50',
              )}
            >
              {v ? '✓ Richtig (true)' : '✗ Falsch (false)'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
