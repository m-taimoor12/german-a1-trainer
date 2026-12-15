import { useEffect, useRef, useState } from 'react';
import { CircleCheck, CircleX, Keyboard, Mic, Square } from 'lucide-react';
import type { EmailTask, FormTask } from '@/content/exam/schreiben-sprechen';
import { introPoints } from '@/content/exam/schreiben-sprechen';
import { listenErrorMessage, listenLong, listenOnce, recognitionSupported, type ListenError, type ListenHandle } from '@/lib/speech';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { cn } from '@/lib/utils';
import { scoreEmail, scoreForm, scoreIntro, scoreQuestion, scoreRequest, toSection, type EmailScore } from './paper';

/* ======================= Writing ======================= */

export interface WritingReview {
  form: { task: FormTask; answers: string[]; correct: boolean[] };
  email: { task: EmailTask; text: string; score: EmailScore };
}

/** Schreiben: Teil 1 form, Teil 2 short message. Reports 0–25 points. */
export function WritingSection({ form, email, onDone }: {
  form: FormTask;
  email: EmailTask;
  onDone: (points: number, review: WritingReview) => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [answers, setAnswers] = useState<string[]>(form.fields.map(() => ''));
  const [text, setText] = useState('');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  const submit = () => {
    const f = scoreForm(form, answers);
    const e = scoreEmail(email, text);
    onDone(toSection(f.points + e.points, f.max + e.max), { form: { task: form, answers, correct: f.correct }, email: { task: email, text, score: e } });
  };

  if (step === 1) {
    return (
      <div className="space-y-5">
        <p className="eyebrow">Schreiben Teil 1 · Fill in the form</p>
        <div className="rounded-2xl border border-ink-100 bg-white p-4 leading-relaxed shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <p lang="de">{form.text}</p>
        </div>
        <div className="card space-y-3 p-5">
          <p className="font-display text-lg font-semibold">Anmeldung / Formular</p>
          {form.fields.map((f, i) => (
            <label key={f.label} className="block">
              <span className="mb-1 block text-sm font-semibold" lang="de">{f.label}</span>
              <input
                value={answers[i]}
                onChange={(e) => setAnswers((a) => a.map((x, j) => (j === i ? e.target.value : x)))}
                lang="de"
                autoComplete="off"
                className="h-11 w-full rounded-xl border-2 border-ink-200 bg-white px-3 outline-none focus:border-gold-500 dark:border-ink-700 dark:bg-ink-900"
              />
            </label>
          ))}
        </div>
        <Button size="lg" block onClick={() => setStep(2)}>Next: Teil 2</Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="eyebrow">Schreiben Teil 2 · Write about 30 words</p>
      <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <p lang="de" className="font-medium">{email.situation}</p>
        <ul className="mt-3 space-y-1.5">
          {email.points.map((p, i) => (
            <li key={i} lang="de" className="flex gap-2 text-sm"><span className="font-bold text-gold-600">{i + 1}.</span>{p.text}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ink-400">{email.formal ? 'Formal: start with "Sehr geehrte Damen und Herren," and end with "Mit freundlichen Grüßen".' : 'Informal: start with "Liebe …," / "Lieber …," and end with "Viele Grüße".'}</p>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        lang="de"
        rows={8}
        placeholder={email.formal ? 'Sehr geehrte Damen und Herren,\n…' : 'Liebe …,\n…'}
        className="w-full rounded-2xl border-2 border-ink-200 bg-white p-4 leading-relaxed outline-none focus:border-gold-500 dark:border-ink-700 dark:bg-ink-900"
        aria-label="Your message"
      />
      <div className="flex items-center justify-between text-sm">
        <span className={cn('font-semibold', words >= 25 ? 'text-das' : 'text-ink-400')}>{words} words {words >= 25 ? '✓' : '(aim for ~30)'}</span>
        <div className="flex gap-1.5">
          {['ä', 'ö', 'ü', 'ß'].map((ch) => (
            <button key={ch} type="button" onClick={() => setText((t) => t + ch)} className="h-9 w-9 rounded-lg border border-ink-200 font-semibold dark:border-ink-700">{ch}</button>
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
        <Button size="lg" className="flex-1" onClick={submit} disabled={words < 5}>Hand in</Button>
      </div>
    </div>
  );
}

export function WritingFeedback({ review }: { review: WritingReview }) {
  const { form, email } = review;
  return (
    <div className="space-y-4">
      <div className="card p-4">
        <p className="mb-2 font-semibold">Teil 1 · Form</p>
        <ul className="space-y-1 text-sm">
          {form.task.fields.map((f, i) => (
            <li key={f.label} className="flex items-start gap-2">
              {form.correct[i] ? <CircleCheck size={16} className="mt-0.5 shrink-0 text-das" /> : <CircleX size={16} className="mt-0.5 shrink-0 text-die" />}
              <span><span className="text-ink-400">{f.label}:</span> <span className={form.correct[i] ? '' : 'text-die line-through'}>{form.answers[i] || '—'}</span>{!form.correct[i] && <span className="ml-1 font-semibold text-das">{f.answer}</span>}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="card p-4">
        <p className="mb-2 font-semibold">Teil 2 · Message <span className="font-normal text-ink-400">(automatic estimate: {email.score.points}/{email.score.max})</span></p>
        <ul className="space-y-1 text-sm">
          <li>{email.score.greeting ? '✅' : '❌'} Greeting {email.task.formal ? '(Sehr geehrte Damen und Herren,)' : '(Liebe/Lieber …,)'}</li>
          {email.task.points.map((p, i) => <li key={i}>{email.score.pointsCovered[i] ? '✅' : '❌'} <span lang="de">{p.text}</span></li>)}
          <li>{email.score.closing ? '✅' : '❌'} Closing {email.task.formal ? '(Mit freundlichen Grüßen)' : '(Viele Grüße)'}</li>
          <li>{email.score.words >= 25 ? '✅' : '⚠️'} Length: {email.score.words} words</li>
        </ul>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-400">Model answer</p>
        <p lang="de" className="mt-1 whitespace-pre-line rounded-xl bg-das/8 p-3 text-sm">{email.task.model}</p>
        <p className="mt-2 text-xs text-ink-400">The app checks structure and content points, not every grammar mistake. Compare your text with the model, or show it to your teacher.</p>
      </div>
    </div>
  );
}

/* ======================= Speech input ======================= */

/** Mic (Chrome/Edge) with a typing fallback. Calls onText with what was said/typed. */
function SpeechInput({ long = false, onText, disabled }: { long?: boolean; onText: (t: string) => void; disabled?: boolean }) {
  const [mode, setMode] = useState<'mic' | 'type'>(recognitionSupported ? 'mic' : 'type');
  const [listening, setListening] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const handle = useRef<ListenHandle | null>(null);
  useEffect(() => () => handle.current?.abort(), []);

  const toggle = async () => {
    if (listening) { handle.current?.stop(); return; }
    setErr(null);
    setListening(true);
    const h = long ? listenLong() : listenOnce();
    handle.current = h;
    try {
      const alts = await h.result;
      onText(alts[0] ?? '');
    } catch (e) {
      setErr(listenErrorMessage(e as ListenError));
    } finally {
      setListening(false);
    }
  };

  if (mode === 'type') {
    return (
      <div className="space-y-2">
        <textarea value={typed} onChange={(e) => setTyped(e.target.value)} rows={long ? 5 : 2} lang="de" disabled={disabled} placeholder="Write what you would say…" className="w-full rounded-2xl border-2 border-ink-200 bg-white p-3 outline-none focus:border-gold-500 dark:border-ink-700 dark:bg-ink-900" />
        <div className="flex gap-2">
          {recognitionSupported && <Button variant="ghost" size="sm" onClick={() => setMode('mic')}><Mic size={15} /> Use mic</Button>}
          <Button className="ml-auto" onClick={() => onText(typed)} disabled={disabled || !typed.trim()}>Submit</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" onClick={toggle} disabled={disabled} className={cn('grid h-16 w-16 place-items-center rounded-full transition active:scale-95 disabled:opacity-40', listening ? 'bg-flag-red text-white' : 'bg-gold-500 text-ink-950')} aria-label={listening ? 'Stop recording' : 'Start recording'}>
        {listening ? <Square size={22} fill="currentColor" /> : <Mic size={28} />}
      </button>
      <p className="text-xs text-ink-400">{listening ? (long ? 'Speaking… tap to finish' : 'Listening…') : 'Tap and speak'}</p>
      {err && <p className="text-sm text-die">{err}</p>}
      <button type="button" onClick={() => setMode('type')} className="inline-flex items-center gap-1 text-xs font-semibold text-ink-400 hover:text-ink-700"><Keyboard size={13} /> Type instead</button>
    </div>
  );
}

/* ======================= Speaking ======================= */

export interface SpeakingReview {
  intro: { text: string; covered: boolean[] };
  questions: { word: string; topic: string; text: string; points: number; example: string }[];
  requests: { task: string; emoji: string; text: string; points: number; example: string }[];
}

type QCard = { topic: string; word: string; example: string; answer: string };
type RCard = { emoji: string; task: string; keywords: string[][]; example: string };

/** Sprechen: Teil 1 intro, Teil 2 question cards, Teil 3 requests. Reports 0–25 points. */
export function SpeakingSection({ qCards, rCards, onDone }: { qCards: QCard[]; rCards: RCard[]; onDone: (points: number, review: SpeakingReview) => void }) {
  const [step, setStep] = useState(0); // 0 = intro, 1..3 questions, 4..6 requests
  const [review, setReview] = useState<SpeakingReview>({ intro: { text: '', covered: [] }, questions: [], requests: [] });
  const [last, setLast] = useState<{ text: string; good: boolean; note: string } | null>(null);

  const finish = (r: SpeakingReview) => {
    const introPts = r.intro.covered.filter(Boolean).length; // max 7
    const qPts = r.questions.reduce((a, q) => a + q.points, 0); // max 9
    const rPts = r.requests.reduce((a, q) => a + q.points, 0); // max 9
    onDone(toSection(introPts + qPts + rPts, introPoints.length + qCards.length * 3 + rCards.length * 3), r);
  };

  const advance = () => {
    setLast(null);
    if (step + 1 > qCards.length + rCards.length) finish(review);
    else setStep(step + 1);
  };

  if (step === 0) {
    return (
      <div className="space-y-5">
        <p className="eyebrow">Sprechen Teil 1 · Introduce yourself</p>
        <p className="text-ink-600 dark:text-ink-200">Say a few sentences about yourself. Use the cards:</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {introPoints.map((p, i) => (
            <div key={p.label} className={cn('rounded-xl px-3 py-2.5 text-center font-semibold', review.intro.covered[i] ? 'bg-das/12 text-das' : 'bg-ink-50 dark:bg-ink-800')} lang="de">
              {review.intro.covered[i] ? '✓ ' : ''}{p.label}
            </div>
          ))}
        </div>
        <SpeechInput long disabled={Boolean(review.intro.text)} onText={(text) => {
          const covered = scoreIntro(text);
          setReview((r) => ({ ...r, intro: { text, covered } }));
        }} />
        {review.intro.text && (
          <div className="card p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">You said</p>
            <p lang="de" className="mt-1">“{review.intro.text}”</p>
            <p className="mt-2 text-sm text-ink-500">{review.intro.covered.filter(Boolean).length} of {introPoints.length} points covered.</p>
            <p className="mt-2 text-xs text-ink-400">Example: Ich heiße Ali. Ich bin 22 Jahre alt. Ich komme aus Pakistan und wohne in Islamabad. Ich spreche Urdu, Englisch und ein bisschen Deutsch. Ich bin Student. Mein Hobby ist Fußball.</p>
          </div>
        )}
        <Button size="lg" block onClick={advance} disabled={!review.intro.text}>Next: Teil 2</Button>
      </div>
    );
  }

  if (step <= qCards.length) {
    const c = qCards[step - 1];
    const done = review.questions.length >= step;
    return (
      <div className="space-y-5">
        <p className="eyebrow">Sprechen Teil 2 · Ask a question ({step}/{qCards.length})</p>
        <div className="mx-auto w-56 rounded-2xl border-2 border-ink-900 bg-white p-5 text-center shadow-md dark:border-paper dark:bg-ink-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Thema: {c.topic}</p>
          <p lang="de" className="mt-3 font-display text-3xl font-semibold">{c.word}</p>
        </div>
        <p className="text-center text-sm text-ink-500">Ask your partner a question with this word.</p>
        <SpeechInput disabled={done} onText={(text) => {
          const s = scoreQuestion(c.word, text);
          setReview((r) => ({ ...r, questions: [...r.questions, { word: c.word, topic: c.topic, text, points: s.points, example: c.example }] }));
          setLast({ text, good: s.points === 3, note: !s.usesWord ? `Use the word "${c.word}".` : !s.isQuestion ? 'Make it a question: start with a W-word or the verb.' : 'Good question!' });
        }} />
        {last && <Feedback last={last} example={`${c.example} – ${c.answer}`} />}
        <Button size="lg" block onClick={advance} disabled={!done}>Next</Button>
      </div>
    );
  }

  const r = rCards[step - qCards.length - 1];
  const done = review.requests.length >= step - qCards.length;
  return (
    <div className="space-y-5">
      <p className="eyebrow">Sprechen Teil 3 · Make a request ({step - qCards.length}/{rCards.length})</p>
      <div className="mx-auto grid h-36 w-36 place-items-center rounded-3xl bg-white text-7xl shadow-md dark:bg-ink-900" aria-hidden>{r.emoji}</div>
      <p className="text-center font-medium">{r.task}</p>
      <SpeechInput disabled={done} onText={(text) => {
        const s = scoreRequest(r, text);
        setReview((x) => ({ ...x, requests: [...x.requests, { task: r.task, emoji: r.emoji, text, points: s.points, example: r.example }] }));
        setLast({ text, good: s.points >= 3, note: s.matched < r.keywords.length ? 'Say what you need (the key words).' : !s.polite ? 'Add "bitte" or "Können Sie …?" to be polite.' : 'Polite and clear!' });
      }} />
      {last && <Feedback last={last} example={r.example} />}
      <Button size="lg" block onClick={advance} disabled={!done}>{step === qCards.length + rCards.length ? 'Finish speaking' : 'Next'}</Button>
    </div>
  );
}

function Feedback({ last, example }: { last: { text: string; good: boolean; note: string }; example: string }) {
  return (
    <div className={cn('rounded-2xl p-4', last.good ? 'bg-das/10' : 'bg-gold-500/12')}>
      <p lang="de" className="font-medium">“{last.text}”</p>
      <p className="mt-1 text-sm">{last.good ? '✅' : '💡'} {last.note}</p>
      <div className="mt-2 flex items-center gap-2 text-sm text-ink-600 dark:text-ink-200">
        <span>Example: <span lang="de" className="font-semibold">{example}</span></span>
        <SpeakButton text={example} size="sm" />
      </div>
    </div>
  );
}

export function SpeakingFeedback({ review }: { review: SpeakingReview }) {
  return (
    <div className="space-y-3">
      <div className="card p-4 text-sm">
        <p className="mb-1 font-semibold">Teil 1 · About you</p>
        <p lang="de" className="text-ink-600 dark:text-ink-200">“{review.intro.text || '—'}”</p>
        <p className="mt-1 text-ink-400">Covered: {introPoints.filter((_, i) => review.intro.covered[i]).map((p) => p.label).join(', ') || 'nothing yet'}</p>
      </div>
      {[...review.questions.map((q) => ({ title: `Teil 2 · ${q.word}`, text: q.text, pts: q.points, ex: q.example })), ...review.requests.map((q) => ({ title: `Teil 3 · ${q.emoji} ${q.task}`, text: q.text, pts: q.points, ex: q.example }))].map((x, i) => (
        <div key={i} className="card p-4 text-sm">
          <p className="font-semibold">{x.title} <span className="font-normal text-ink-400">({x.pts}/3)</span></p>
          <p lang="de" className="text-ink-600 dark:text-ink-200">You: “{x.text}”</p>
          <p lang="de" className="text-das">Example: {x.ex}</p>
        </div>
      ))}
    </div>
  );
}
