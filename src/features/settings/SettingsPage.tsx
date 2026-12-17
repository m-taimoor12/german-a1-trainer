import { useEffect, useRef, useState } from 'react';
import { Download, Monitor, Moon, Sun, Trash2, Upload, Volume2 } from 'lucide-react';
import { useSettings, type Theme } from '@/store/settings';
import { useProgress } from '@/store/progress';
import { germanVoices, isNativeApp, recognitionSupported, speak, ttsSupported, whenVoicesReady } from '@/lib/speech';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

const field = 'h-11 w-full rounded-xl border border-ink-200 bg-white px-3 dark:border-ink-700 dark:bg-ink-900';

export function SettingsPage() {
  const s = useSettings();
  const progress = useProgress();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(germanVoices());
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    whenVoicesReady().then(setVoices);
  }, []);

  const themes: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  const exportProgress = () => {
    const { xp, streak, lastActiveDay, activity, lessons, cards, pronunciation, mistakes, unitTests, dailyQuiz, games, exam, done } = useProgress.getState();
    const data = { xp, streak, lastActiveDay, activity, lessons, cards, pronunciation, mistakes, unitTests, dailyQuiz, games, exam, done };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `wortweg-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importProgress = async (file: File) => {
    try {
      const ok = progress.importProgress(JSON.parse(await file.text()));
      setMessage(ok ? 'Progress imported.' : 'That file is not a Wortweg backup.');
    } catch {
      setMessage('Could not read that file.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader eyebrow="Preferences" title="Settings" />

      <Section title="Appearance">
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme">
          {themes.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={s.theme === value}
              onClick={() => s.setTheme(value)}
              className={cn(
                'flex flex-col items-center gap-1.5 rounded-2xl border-2 py-3 text-sm font-semibold transition',
                s.theme === value ? 'border-gold-500 bg-gold-500/10' : 'border-ink-100 hover:border-ink-300 dark:border-ink-800',
              )}
            >
              <Icon size={20} /> {label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="German voice" description={isNativeApp ? "The app speaks with your phone's German voice." : "Natural voices sound best. On Windows, Edge has very good German voices."}>
        {!ttsSupported ? (
          <p className="text-sm text-die">This browser can't play speech.</p>
        ) : (
          <>
            {!isNativeApp && <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Voice</span>
              <select className={field} value={s.voiceURI ?? ''} onChange={(e) => s.setVoice(e.target.value || null)}>
                <option value="">Automatic (best available)</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
                ))}
              </select>
              {voices.length === 0 && <span className="mt-1.5 block text-sm text-die">No German voice found. Install one in your system's language settings or use Chrome/Edge.</span>}
            </label>}
            {isNativeApp && <p className="text-sm text-ink-400">To change the voice, open Android Settings → Text-to-speech.</p>}
            <label className="block">
              <span className="mb-1.5 flex justify-between text-sm font-semibold">Speed <span className="tabular-nums text-ink-400">{s.rate.toFixed(2)}×</span></span>
              <input type="range" min={0.6} max={1.1} step={0.05} value={s.rate} onChange={(e) => s.setRate(Number(e.target.value))} className="w-full accent-gold-500" />
            </label>
            <Button variant="secondary" onClick={() => speak('Hallo! Ich heiße Wortweg. Wie geht es Ihnen?', { rate: s.rate, voiceURI: s.voiceURI })}>
              <Volume2 size={17} /> Test voice
            </Button>
          </>
        )}
        <p className={cn('rounded-xl px-3 py-2 text-sm', recognitionSupported ? 'bg-das/10 text-das' : 'bg-gold-500/12 text-ink-700 dark:text-ink-100')}>
          {recognitionSupported ? (isNativeApp ? '✓ Pronunciation check uses your phone\'s speech recognition (needs internet).' : '✓ Pronunciation check is available in this browser.') : 'Pronunciation check needs Chrome or Edge.'}
        </p>
      </Section>

      <Section title="Learning">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Daily goal</span>
          <select className={field} value={s.dailyGoal} onChange={(e) => s.setDailyGoal(Number(e.target.value))}>
            <option value={30}>Relaxed: 30 XP</option>
            <option value={50}>Regular: 50 XP</option>
            <option value={80}>Serious: 80 XP</option>
            <option value={120}>Exam mode: 120 XP</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Exam date</span>
          <input type="date" className={field} value={s.examDate} onChange={(e) => e.target.value && s.setExamDate(e.target.value)} />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold">Unlock all units</span>
            <span className="block text-sm text-ink-500 dark:text-ink-300">Open every lesson without finishing the one before.</span>
          </span>
          <input type="checkbox" checked={s.unlockAll} onChange={(e) => s.setUnlockAll(e.target.checked)} className="h-5 w-5 accent-gold-500" />
        </label>
      </Section>

      <Section title="Your data" description="Progress is saved only in this browser. Export a backup to move it to another device.">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={exportProgress}><Download size={17} /> Export</Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}><Upload size={17} /> Import</Button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importProgress(e.target.files[0])} />
          <Button
            variant="ghost"
            className="text-die"
            onClick={() => {
              if (confirm('Delete all progress? This cannot be undone.')) {
                progress.reset();
                setMessage('Progress reset.');
              }
            }}
          >
            <Trash2 size={17} /> Reset progress
          </Button>
        </div>
        {message && <p className="text-sm font-medium text-das" role="status">{message}</p>}
      </Section>

      <p className="pb-4 text-center text-xs text-ink-400">
        Wortweg v0.1 · Built by Muhammad Taimoor ·{' '}
        <a className="underline" href="https://github.com/m-taimoor12/german-a1-trainer" target="_blank" rel="noreferrer">Source on GitHub</a>
      </p>
    </div>
  );
}
