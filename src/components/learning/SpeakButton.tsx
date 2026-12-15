import { useEffect, useState } from 'react';
import { Turtle, Volume2 } from 'lucide-react';
import { speak, ttsSupported } from '@/lib/speech';
import { useSettings } from '@/store/settings';
import { cn } from '@/lib/utils';

/** Plays German audio for `text`. Optional slow-speed button. */
export function SpeakButton({ text, size = 'md', withSlow = false, autoPlay = false, className }: {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  withSlow?: boolean;
  autoPlay?: boolean;
  className?: string;
}) {
  const rate = useSettings((s) => s.rate);
  const voiceURI = useSettings((s) => s.voiceURI);
  const [playing, setPlaying] = useState<'normal' | 'slow' | null>(null);

  const play = (slow = false) => {
    setPlaying(slow ? 'slow' : 'normal');
    speak(text, { rate: slow ? Math.max(0.5, rate - 0.35) : rate, voiceURI, onEnd: () => setPlaying(null) });
  };

  useEffect(() => {
    if (!autoPlay) return;
    const t = setTimeout(() => play(), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, autoPlay]);

  if (!ttsSupported) return null;

  const dims = size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  const icon = size === 'lg' ? 26 : size === 'sm' ? 17 : 20;

  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <button
        type="button"
        onClick={() => play()}
        aria-label={`Listen: ${text}`}
        title="Listen"
        className={cn(
          'grid place-items-center rounded-full bg-ink-900 text-paper shadow-sm transition hover:scale-105 active:scale-95 dark:bg-paper dark:text-ink-900',
          dims,
          playing === 'normal' && 'ring-4 ring-gold-400/50',
        )}
      >
        <Volume2 size={icon} />
      </button>
      {withSlow && (
        <button
          type="button"
          onClick={() => play(true)}
          aria-label={`Listen slowly: ${text}`}
          title="Listen slowly"
          className={cn(
            'grid h-9 w-9 place-items-center rounded-full border border-ink-200 text-ink-600 transition hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800',
            playing === 'slow' && 'ring-4 ring-gold-400/50',
          )}
        >
          <Turtle size={17} />
        </button>
      )}
    </div>
  );
}
