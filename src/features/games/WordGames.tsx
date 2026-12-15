import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Lightbulb, Mic, SkipForward, Square } from 'lucide-react';
import type { Word } from '@/types/content';
import { speak, listenOnce, recognitionSupported, type ListenHandle } from '@/lib/speech';
import { scorePronunciation } from '@/lib/pronunciation';
import { GermanWord, WordPicture } from '@/components/learning/WordBits';
import { genderStyles } from '@/components/learning/gender';
import { Button } from '@/components/ui/Button';
import { cn, shuffle, spokenText, withArticle } from '@/lib/utils';
import { GameHud, useCountdown, type GameProps } from './gameKit';

/* ======================= Der · Die · Das race ======================= */

/** 60 seconds: tap the right article for as many nouns as you can. */
export function ArticleRush({ words, onEnd }: GameProps) {
  const nouns = useMemo(() => shuffle(words.filter((w) => w.kind === 'noun' && w.article)), [words]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<{ ok: boolean; right: string } | null>(null);
  const missed = useRef<string[]>([]);
  const left = useCountdown(60, () => onEnd(score, missed.current.length ? `Practise: ${missed.current.slice(0, 6).join(', ')}` : 'No mistakes!'));
  const word = nouns[i % Math.max(nouns.length, 1)];

  if (!word) return <p className="text-ink-500">Learn a few nouns first, then come back!</p>;

  const answer = (a: 'der' | 'die' | 'das') => {
    if (flash) return;
    const ok = a === word.article;
    if (ok) {
      setScore((s) => s + 1 + (streak >= 4 ? 1 : 0)); // bonus point on a streak
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
      missed.current.push(`${word.article} ${word.de}`);
    }
    setFlash({ ok, right: `${word.article} ${word.de}` });
    speak(`${word.article} ${word.de}`);
    setTimeout(() => { setFlash(null); setI((n) => n + 1); }, ok ? 450 : 1100);
  };

  return (
    <div className="flex flex-1 flex-col">
      <GameHud score={score} timeLeft={left} streak={streak} />
      <motion.div key={i} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card flex flex-col items-center px-6 py-10 text-center">
        <WordPicture word={word} size="md" />
        <p lang="de" className="mt-4 font-display text-4xl font-semibold">{word.de}</p>
        <p className="mt-1 text-ink-500">{word.en}</p>
        <p className={cn('mt-3 h-6 font-semibold', flash?.ok ? 'text-das' : 'text-die')}>{flash ? (flash.ok ? '✓ Richtig!' : `✗ ${flash.right}`) : ''}</p>
      </motion.div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {(['der', 'die', 'das'] as const).map((a) => (
          <button key={a} type="button" onClick={() => answer(a)} className={cn('h-20 rounded-2xl border-2 font-display text-3xl font-bold transition active:scale-95', genderStyles[a].text, genderStyles[a].bg, 'border-current/20')}>
            {a}
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-ink-400">5 right in a row = double points 🔥</p>
    </div>
  );
}

/* ======================= Memory ======================= */

interface MemCard { key: string; wordId: string; face: 'picture' | 'word'; word: Word }

/** Classic memory: find the picture that belongs to each German word. */
export function MemoryMatch({ words, onEnd }: GameProps) {
  const cards = useMemo<MemCard[]>(() => {
    const picked: Word[] = [];
    const seen = new Set<string>();
    for (const w of words) {
      if ((w.emoji || w.display) && !seen.has(w.emoji ?? w.display!) && withArticle(w).length <= 20) {
        seen.add(w.emoji ?? w.display!);
        picked.push(w);
      }
      if (picked.length === 6) break;
    }
    return shuffle(picked.flatMap((w) => [
      { key: `${w.id}-p`, wordId: w.id, face: 'picture' as const, word: w },
      { key: `${w.id}-w`, wordId: w.id, face: 'word' as const, word: w },
    ]));
  }, [words]);
  const [open, setOpen] = useState<string[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const ended = useRef(false);

  useEffect(() => {
    if (!ended.current && cards.length && found.length === cards.length / 2) {
      ended.current = true;
      const score = Math.max(10, 100 - (moves - cards.length / 2) * 6);
      setTimeout(() => onEnd(score, `${moves} moves for ${cards.length / 2} pairs`), 600);
    }
  }, [found, cards.length, moves, onEnd]);

  const flip = (c: MemCard) => {
    if (open.length === 2 || open.includes(c.key) || found.includes(c.wordId)) return;
    if (c.face === 'word') speak(spokenText(c.word));
    const next = [...open, c.key];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((k) => cards.find((x) => x.key === k)!);
      if (a.wordId === b.wordId) {
        setFound((f) => [...f, a.wordId]);
        setOpen([]);
      } else {
        setTimeout(() => setOpen([]), 900);
      }
    }
  };

  return (
    <div>
      <GameHud score={found.length} total={cards.length / 2} />
      <p className="mb-3 text-sm text-ink-500">Moves: {moves}</p>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {cards.map((c) => {
          const shown = open.includes(c.key) || found.includes(c.wordId);
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => flip(c)}
              aria-label={shown ? (c.face === 'word' ? withArticle(c.word) : c.word.en) : 'Hidden card'}
              className={cn(
                'grid aspect-[4/3] place-items-center rounded-2xl p-2 text-center transition',
                found.includes(c.wordId) ? 'bg-das/12 ring-2 ring-das/40' : shown ? 'bg-white shadow-md ring-2 ring-gold-500 dark:bg-ink-900' : 'bg-ink-900 text-paper hover:-translate-y-0.5 dark:bg-ink-700',
              )}
            >
              {!shown ? <span className="font-display text-2xl text-gold-400">W</span> : c.face === 'picture' ? (
                <span className="text-4xl">{c.word.emoji ?? <span className="font-display font-semibold">{c.word.display}</span>}</span>
              ) : (
                <span lang="de" className="text-sm font-semibold leading-tight"><GermanWord word={c.word} /></span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ======================= Word scramble ======================= */

/** Rebuild the German word from its shuffled letters. */
export function WordScramble({ words, onEnd }: GameProps) {
  const ROUNDS = 8;
  const list = useMemo(() => words.filter((w) => /^[\p{L}]{3,12}$/u.test(w.de)).slice(0, ROUNDS), [words]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const [state, setState] = useState<'play' | 'right' | 'wrong'>('play');
  const word = list[i];
  const letters = useMemo(() => {
    if (!word) return [];
    let s = shuffle(word.de.split(''));
    if (s.join('') === word.de && s.length > 1) s = [...s.slice(1), s[0]];
    return s;
  }, [word]);

  if (!word) return <p className="text-ink-500">Not enough words yet. Finish a lesson first!</p>;
  const built = picked.map((p) => letters[p]).join('');

  const next = (gained: number) => {
    const total = score + gained;
    setScore(total);
    setTimeout(() => {
      if (i + 1 >= list.length) onEnd(total, `${total} of ${list.length} words`);
      else { setI(i + 1); setPicked([]); setHint(false); setState('play'); }
    }, 1200);
  };

  const tap = (k: number) => {
    if (state !== 'play' || picked.includes(k)) return;
    const nextPicked = [...picked, k];
    setPicked(nextPicked);
    if (nextPicked.length === letters.length) {
      const ok = nextPicked.map((p) => letters[p]).join('').toLowerCase() === word.de.toLowerCase();
      setState(ok ? 'right' : 'wrong');
      speak(spokenText(word));
      next(ok ? 1 : 0);
    }
  };

  return (
    <div>
      <GameHud score={score} total={list.length} />
      <div className="card flex flex-col items-center px-6 py-8 text-center">
        <WordPicture word={word} size="md" />
        <p className="mt-3 text-lg text-ink-600 dark:text-ink-200">{word.en}</p>
        {hint && word.article && <p className={cn('mt-1 font-semibold', genderStyles[word.article].text)}>{word.article} …</p>}
        <div className="mt-5 flex min-h-14 flex-wrap justify-center gap-1.5" lang="de" aria-label="Your word">
          {letters.map((_, k) => (
            <span key={k} className={cn('grid h-12 w-10 place-items-center rounded-xl border-2 font-display text-2xl font-semibold', state === 'right' ? 'border-das bg-das/10' : state === 'wrong' ? 'border-die bg-die/10' : 'border-ink-200 dark:border-ink-700')}>
              {built[k] ?? ''}
            </span>
          ))}
        </div>
        {state === 'wrong' && <p lang="de" className="mt-2 font-semibold text-die">✗ {word.de}</p>}
        {state === 'right' && <p className="mt-2 font-semibold text-das">✓ Super!</p>}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {letters.map((ch, k) => (
          <button key={k} type="button" disabled={picked.includes(k) || state !== 'play'} onClick={() => tap(k)} className={cn('h-12 w-11 rounded-xl bg-ink-900 font-display text-xl font-semibold text-paper transition active:scale-90 disabled:opacity-20 dark:bg-paper dark:text-ink-900')}>
            {ch}
          </button>
        ))}
      </div>
      <div className="mt-4 flex justify-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => setPicked([])} disabled={state !== 'play'}>Clear</Button>
        <Button variant="ghost" size="sm" onClick={() => setHint(true)} disabled={hint || state !== 'play'}><Lightbulb size={15} /> Hint</Button>
        <Button variant="ghost" size="sm" onClick={() => { setState('wrong'); next(0); }} disabled={state !== 'play'}><SkipForward size={15} /> Skip</Button>
      </div>
    </div>
  );
}

/* ======================= Sprich schnell! ======================= */

/** 60 seconds: say as many words correctly as you can (needs Chrome/Edge). */
export function SpeakRace({ words, onEnd }: GameProps) {
  const list = useMemo(() => words.filter((w) => w.kind !== 'phrase' || w.de.split(' ').length <= 3), [words]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const handle = useRef<ListenHandle | null>(null);
  const scoreRef = useRef(0);
  const left = useCountdown(60, () => {
    handle.current?.abort();
    onEnd(scoreRef.current, `${scoreRef.current} words understood in 60 seconds`);
  }, recognitionSupported);
  const word = list[i % Math.max(list.length, 1)];

  useEffect(() => () => handle.current?.abort(), []);

  if (!recognitionSupported) {
    return <p className="rounded-2xl bg-gold-500/12 p-4 text-ink-700 dark:text-ink-100">This game needs the microphone check, which works in <strong>Chrome</strong> or <strong>Edge</strong>. Open Wortweg there to play!</p>;
  }
  if (!word) return null;

  const listen = async () => {
    if (listening) { handle.current?.stop(); return; }
    setListening(true);
    setFeedback(null);
    const h = listenOnce();
    handle.current = h;
    try {
      const alts = await h.result;
      const r = scorePronunciation(spokenText(word), alts);
      if (r.verdict === 'correct') {
        scoreRef.current += 1;
        setScore(scoreRef.current);
        setFeedback('✓ Richtig!');
        setI((n) => n + 1);
      } else {
        setFeedback(`✗ Heard: "${r.heard}". Try again or skip.`);
      }
    } catch {
      setFeedback('Didn\'t catch that. Tap the mic again.');
    } finally {
      setListening(false);
    }
  };

  return (
    <div>
      <GameHud score={score} timeLeft={left} />
      <motion.div key={i} initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card flex flex-col items-center px-6 py-8 text-center">
        <WordPicture word={word} size="md" />
        <p lang="de" className="mt-4 font-display text-3xl font-semibold"><GermanWord word={word} /></p>
        <p className="mt-1 text-ink-500">{word.en}</p>
        <p className={cn('mt-3 h-6 text-sm font-semibold', feedback?.startsWith('✓') ? 'text-das' : 'text-die')}>{feedback}</p>
        <button type="button" onClick={listen} className={cn('mt-4 grid h-20 w-20 place-items-center rounded-full transition active:scale-95', listening ? 'bg-flag-red text-white' : 'bg-gold-500 text-ink-950')} aria-label={listening ? 'Stop' : 'Speak'}>
          {listening ? <Square size={26} fill="currentColor" /> : <Mic size={32} />}
        </button>
      </motion.div>
      <div className="mt-4 flex justify-center">
        <Button variant="ghost" onClick={() => { setFeedback(null); setI((n) => n + 1); }}><SkipForward size={16} /> Skip</Button>
      </div>
    </div>
  );
}
