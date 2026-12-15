import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Play, Square } from 'lucide-react';
import { dialogues } from '@/content/dialogues';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { speak, stopSpeaking } from '@/lib/speech';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/learning/SpeakButton';
import { PronounceCheck } from '@/components/learning/PronounceCheck';
import { cn } from '@/lib/utils';

const PITCH_A = 1.18; // makes the app's role sound different from the learner's

/** List of role-play dialogues. */
export function DialoguesPage() {
  const done = useProgress((s) => s.done);
  return (
    <div>
      <Link to="/practice" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper"><ArrowLeft size={16} /> Practice</Link>
      <PageHeader eyebrow="Rollenspiel" title="Dialogues" description="Real situations. The app plays one person, you play the other: listen, then say your line into the mic." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {dialogues.map((d) => (
          <Link key={d.id} to={`/practice/dialogues/${d.id}`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold-500/12 text-3xl" aria-hidden>{d.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold">{d.title}</p>
              <p className="text-sm text-ink-500 dark:text-ink-300">{d.titleEn} · Unit {d.unit}</p>
            </div>
            {done[`dialogue:${d.id}`] && <span className="text-sm font-semibold text-das">✓</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Step-by-step role play, or listen to the whole dialogue. */
export function DialoguePlayPage() {
  const { dialogueId = '' } = useParams();
  const d = dialogues.find((x) => x.id === dialogueId);
  const rate = useSettings((s) => s.rate);
  const voiceURI = useSettings((s) => s.voiceURI);
  const markDone = useProgress((s) => s.markDone);
  const [step, setStep] = useState(0);
  const [showEn, setShowEn] = useState(false);
  const [hideMine, setHideMine] = useState(false);
  const [playingAll, setPlayingAll] = useState<number | null>(null);
  const stopped = useRef(true);
  const endRef = useRef<HTMLDivElement>(null);

  // The app speaks its own lines automatically
  useEffect(() => {
    if (!d || playingAll !== null) return;
    const line = d.lines[step];
    if (line && line.who === 'A') {
      const t = setTimeout(() => speak(line.de, { rate, voiceURI, pitch: PITCH_A }), 300);
      return () => clearTimeout(t);
    }
  }, [step, d, rate, voiceURI, playingAll]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [step]);

  useEffect(() => () => { stopped.current = true; stopSpeaking(); }, []);

  if (!d) return <Navigate to="/practice/dialogues" replace />;
  const finished = step >= d.lines.length;

  const playAll = () => {
    if (playingAll !== null) {
      stopped.current = true;
      stopSpeaking();
      setPlayingAll(null);
      return;
    }
    stopped.current = false;
    const go = (i: number) => {
      if (stopped.current || i >= d.lines.length) { setPlayingAll(null); return; }
      setPlayingAll(i);
      const l = d.lines[i];
      speak(l.de, { rate, voiceURI, pitch: l.who === 'A' ? PITCH_A : 0.9, onEnd: () => setTimeout(() => go(i + 1), 400) });
    };
    go(0);
  };

  const next = () => {
    const n = step + 1;
    setStep(n);
    if (n >= d.lines.length) markDone(`dialogue:${d.id}`, 10);
  };

  const shown = playingAll !== null ? d.lines : d.lines.slice(0, Math.min(step + 1, d.lines.length));

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/practice/dialogues" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-paper"><ArrowLeft size={16} /> All dialogues</Link>
      <header className="mb-5 flex flex-wrap items-center gap-3">
        <span className="text-4xl" aria-hidden>{d.emoji}</span>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold">{d.title}</h1>
          <p className="text-ink-500 dark:text-ink-300">{d.titleEn} · {d.roles.A} and you</p>
        </div>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={playAll}>{playingAll !== null ? <><Square size={13} fill="currentColor" /> Stop</> : <><Play size={13} fill="currentColor" /> Listen to all</>}</Button>
        <Button size="sm" variant="ghost" onClick={() => setShowEn((v) => !v)}>{showEn ? <EyeOff size={15} /> : <Eye size={15} />} English</Button>
        <Button size="sm" variant="ghost" onClick={() => setHideMine((v) => !v)}>{hideMine ? 'Show my lines' : 'Hide my lines (harder)'}</Button>
      </div>

      <ol className="space-y-3" aria-live="polite">
        {shown.map((l, i) => {
          const mine = l.who === 'B';
          const current = playingAll === null && i === step;
          return (
            <li key={i} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
              <div className={cn(
                'max-w-[88%] rounded-3xl px-4 py-3 shadow-sm',
                mine ? 'rounded-br-md bg-ink-900 text-paper dark:bg-paper dark:text-ink-900' : 'rounded-bl-md bg-white dark:bg-ink-900',
                playingAll === i && 'ring-2 ring-gold-500',
              )}>
                <p className={cn('mb-0.5 text-[0.7rem] font-bold uppercase tracking-wider', mine ? 'text-gold-300 dark:text-gold-600' : 'text-ink-400')}>{mine ? 'You' : d.roles.A}</p>
                <p lang="de" className={cn('font-medium', mine && hideMine && current && 'blur-sm')}>{l.de}</p>
                {showEn && <p className={cn('mt-0.5 text-sm', mine ? 'text-ink-300 dark:text-ink-500' : 'text-ink-500')}>{l.en}</p>}
                <div className="mt-2 flex items-center gap-2">
                  <SpeakButton text={l.de} size="sm" />
                </div>
                {mine && current && (
                  <div className="mt-3 rounded-2xl bg-paper p-3 text-ink-900 dark:bg-ink-800 dark:text-paper">
                    <PronounceCheck word={{ id: `dlg-${d.id}-${i}`, de: l.de, en: l.en, kind: 'phrase' }} compact />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <div ref={endRef} />

      {playingAll === null && (
        <div className="mt-5">
          {!finished ? (
            <Button size="lg" block onClick={next}>{d.lines[step].who === 'B' ? 'Next (after you said it)' : 'Next'} <ArrowRight size={18} /></Button>
          ) : (
            <div className="card p-5 text-center">
              <p className="text-2xl">🎉</p>
              <p className="mt-1 font-semibold">Dialogue complete! +10 XP</p>
              <div className="mt-4 flex justify-center gap-2">
                <Button variant="secondary" onClick={() => setStep(0)}>Again</Button>
                <Button onClick={() => { setHideMine(true); setStep(0); }}>Again, without reading</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
