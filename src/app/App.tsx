import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { LearnPage } from '@/features/learn/LearnPage';
import { UnitPage } from '@/features/learn/UnitPage';
import { LessonPage } from '@/features/learn/LessonPage';
import { ReviewPage } from '@/features/review/ReviewPage';
import { SpeakPage } from '@/features/speak/SpeakPage';
import { WordsPage } from '@/features/words/WordsPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { applyTheme, useSettings } from '@/store/settings';
import { whenVoicesReady } from '@/lib/speech';

export function App() {
  const theme = useSettings((s) => s.theme);

  // Keep <html class="dark"> in sync with the setting and the OS preference
  useEffect(() => {
    applyTheme(theme);
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => theme === 'system' && applyTheme('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  // Warm up the speech voices so the first "listen" is instant
  useEffect(() => {
    whenVoicesReady();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {/* Hash routing works on GitHub Pages without server rewrites */}
      <HashRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="learn" element={<LearnPage />} />
            <Route path="learn/:unitId" element={<UnitPage />} />
            <Route path="review" element={<ReviewPage />} />
            <Route path="speak" element={<SpeakPage />} />
            <Route path="words" element={<WordsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="lesson/:lessonId" element={<LessonPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </MotionConfig>
  );
}
