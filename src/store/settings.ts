// User settings, saved in localStorage.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';

export interface SettingsState {
  theme: Theme;
  /** Speech rate for German audio (0.6 slow – 1.1 fast) */
  rate: number;
  voiceURI: string | null;
  /** Daily XP goal */
  dailyGoal: number;
  /** Exam day, YYYY-MM-DD */
  examDate: string;
  /** Let the learner open every unit without finishing the one before */
  unlockAll: boolean;
  setTheme: (t: Theme) => void;
  setRate: (r: number) => void;
  setVoice: (uri: string | null) => void;
  setDailyGoal: (g: number) => void;
  setExamDate: (d: string) => void;
  setUnlockAll: (v: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      rate: 0.9,
      voiceURI: null,
      dailyGoal: 50,
      examDate: '2027-01-04',
      unlockAll: false,
      setTheme: (theme) => set({ theme }),
      setRate: (rate) => set({ rate }),
      setVoice: (voiceURI) => set({ voiceURI }),
      setDailyGoal: (dailyGoal) => set({ dailyGoal }),
      setExamDate: (examDate) => set({ examDate }),
      setUnlockAll: (unlockAll) => set({ unlockAll }),
    }),
    { name: 'wortweg-settings', version: 1 },
  ),
);

/** Apply the theme to <html>. Called on start and whenever it changes. */
export function applyTheme(theme: Theme): void {
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0c1424' : '#faf7f0');
}
