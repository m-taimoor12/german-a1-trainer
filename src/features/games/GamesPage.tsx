import { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight, RotateCcw, Trophy } from 'lucide-react';
import { useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FocusLayout, QuizIntro } from '@/features/quiz/FocusLayout';
import { QuizPlayer } from '@/features/quiz/QuizPlayer';
import { buildQuiz } from '@/features/quiz/build';
import type { AnswerRecord } from '@/features/quiz/types';
import { ArticleRush, MemoryMatch, SpeakRace, WordScramble } from './WordGames';
import { ClockGame, NumberHunt } from './NumberTimeGames';
import { gameWords, type GameProps } from './gameKit';

/** Sentence builder: 6 "put the words in order" rounds. */
function SentenceBuilder({ words, onEnd }: GameProps) {
  const questions = useMemo(() => buildQuiz({ words, count: 6, kinds: ['order'] }), [words]);
  if (questions.length === 0) return <p className="text-ink-500">Learn a few phrase lessons first, then come back!</p>;
  return (
    <QuizPlayer
      questions={questions}
      onFinish={(records: AnswerRecord[]) => {
        const right = records.filter((r) => r.correct).length;
        onEnd(right, `${right} of ${records.length} sentences built correctly`);
      }}
    />
  );
}

export interface GameInfo {
  id: string;
  title: string;
  emoji: string;
  skill: string;
  how: string[];
  C: (p: GameProps) => React.ReactElement | null;
}

export const GAMES: GameInfo[] = [
  { id: 'der-die-das', title: 'Der · Die · Das race', emoji: '🏁', skill: 'Articles', how: ['A noun appears: tap der, die or das', '60 seconds, as many as you can', '5 in a row = double points'], C: ArticleRush },
  { id: 'memory', title: 'Memory', emoji: '🃏', skill: 'Vocabulary', how: ['Find each picture and its German word', 'You hear the word when you flip it', 'Fewer moves = more points'], C: MemoryMatch },
  { id: 'zahlen', title: 'Zahlen hunt', emoji: '🔢', skill: 'Listening numbers', how: ['Listen to a German number', 'Tap the digits you heard', 'Watch out for 46 ↔ 64!'], C: NumberHunt },
  { id: 'uhrzeit', title: 'Uhrzeit', emoji: '🕰️', skill: 'Telling the time', how: ['Read the clock', 'Choose the everyday German time', 'Remember: halb acht = 7:30'], C: ClockGame },
  { id: 'sentences', title: 'Sentence builder', emoji: '🧱', skill: 'Word order', how: ['Tap the words in the right order', 'The verb usually comes second', '6 sentences'], C: SentenceBuilder },
  { id: 'scramble', title: 'Word scramble', emoji: '🔤', skill: 'Spelling', how: ['Letters are mixed up', 'Tap them in the right order', 'Use a hint if you need it'], C: WordScramble },
  { id: 'sprich', title: 'Sprich schnell!', emoji: '🎙️', skill: 'Speaking', how: ['Say each word into the mic', '60 seconds: how many can you say?', 'Needs Chrome or Edge'], C: SpeakRace },
];

/** Grid of all games with best scores. */
export function GamesPage() {
  const games = useProgress((s) => s.games);
  return (
    <div>
      <PageHeader eyebrow="Spielen" title="Games" description="Learn faster by playing. Every game uses your own words and gives XP." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((g) => (
          <Link key={g.id} to={`/games/${g.id}`} className="card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gold-500/12 text-3xl" aria-hidden>{g.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold">{g.title}</p>
              <p className="text-sm text-ink-500 dark:text-ink-300">{g.skill}</p>
              {games[g.id] && <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-gold-600"><Trophy size={12} /> Best {games[g.id].best}</p>}
            </div>
            <ArrowRight size={18} className="text-ink-300 transition group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Intro → game → result for one game. */
export function GamePlayPage() {
  const { gameId = '' } = useParams();
  const game = GAMES.find((g) => g.id === gameId);
  const s = useProgress();
  const unlockAll = useSettings((x) => x.unlockAll);
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro');
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ score: number; summary?: string; best: boolean; xp: number } | null>(null);
  const ended = useRef(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const words = useMemo(() => gameWords(s.cards, s.lessons, s.unitTests, unlockAll), [round]);

  if (!game) return <Navigate to="/games" replace />;
  const best = s.games[game.id]?.best;

  const onEnd = (score: number, summary?: string) => {
    if (ended.current) return;
    ended.current = true;
    const r = s.recordGame(game.id, score);
    setResult({ score, summary, ...r });
    setPhase('done');
  };
  const start = () => {
    ended.current = false;
    setResult(null);
    setRound((r) => r + 1);
    setPhase('play');
  };

  return (
    <FocusLayout title={`${game.emoji} ${game.title}`} closeTo="/games">
      {phase === 'intro' && (
        <QuizIntro emoji={game.emoji} title={game.title} lines={[...game.how, best !== undefined ? `🏆 Your best: ${best}` : '']}>
          <Button variant="gold" size="lg" block onClick={start}>Play <ArrowRight size={18} /></Button>
        </QuizIntro>
      )}
      {phase === 'play' && <game.C key={round} words={words} onEnd={onEnd} />}
      {phase === 'done' && result && (
        <QuizIntro
          emoji={result.best ? '🏆' : '🎉'}
          title={result.best ? `New best: ${result.score}!` : `Score: ${result.score}`}
          lines={[result.summary ?? '', `+${result.xp} XP`, best !== undefined && !result.best ? `Your best: ${Math.max(best, result.score)}` : '']}
        >
          <Button size="lg" block onClick={start}><RotateCcw size={17} /> Play again</Button>
          <ButtonLink to="/games" variant="secondary" block>All games</ButtonLink>
        </QuizIntro>
      )}
    </FocusLayout>
  );
}
