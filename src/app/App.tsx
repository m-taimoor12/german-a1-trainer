import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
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
import { TopicsPage } from '@/features/topics/TopicsPage';
import { TopicPage } from '@/features/topics/TopicPage';
import { TopicQuizPage } from '@/features/topics/TopicQuizPage';
import { DailyQuizPage } from '@/features/quiz/DailyQuizPage';
import { UnitTestPage } from '@/features/quiz/UnitTestPage';
import { GamesPage, GamePlayPage } from '@/features/games/GamesPage';
import { SoundsPage, SoundDetailPage } from '@/features/practice/SoundsPage';
import { DialoguesPage, DialoguePlayPage } from '@/features/practice/DialoguesPage';
import { StoriesPage, StoryReadPage } from '@/features/practice/StoriesPage';
import { GrammarReadPage, GrammarRefPage, PracticePage, StudyPlanPage, WeakQuizPage } from '@/features/practice/PracticePages';
import { ExamPage, ExamRunPage } from '@/features/exam/ExamPages';
import { applyTheme, useSettings } from '@/store/settings';
import { whenVoicesReady } from '@/lib/speech';

/** Re-mounts its page whenever the URL changes, so a page never keeps the state of the previous one. */
function Fresh({ children }: { children: React.ReactElement }) {
  const { pathname, search } = useLocation();
  return <div key={pathname + search} className="contents">{children}</div>;
}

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
            <Route path="topics" element={<TopicsPage />} />
            <Route path="topics/:topicId" element={<Fresh><TopicPage /></Fresh>} />
            <Route path="practice" element={<PracticePage />} />
            <Route path="practice/sounds" element={<SoundsPage />} />
            <Route path="practice/sounds/:soundId" element={<Fresh><SoundDetailPage /></Fresh>} />
            <Route path="practice/dialogues" element={<DialoguesPage />} />
            <Route path="practice/dialogues/:dialogueId" element={<Fresh><DialoguePlayPage /></Fresh>} />
            <Route path="practice/stories" element={<StoriesPage />} />
            <Route path="practice/stories/:storyId" element={<Fresh><StoryReadPage /></Fresh>} />
            <Route path="games" element={<GamesPage />} />
            <Route path="exam" element={<ExamPage />} />
            <Route path="grammar" element={<GrammarRefPage />} />
            <Route path="grammar/:lessonId" element={<GrammarReadPage />} />
            <Route path="plan" element={<StudyPlanPage />} />
            <Route path="review" element={<ReviewPage />} />
            <Route path="speak" element={<Fresh><SpeakPage /></Fresh>} />
            <Route path="words" element={<WordsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          {/* Full-screen focus pages */}
          <Route path="lesson/:lessonId" element={<LessonPage />} />
          <Route path="test/:unitId" element={<Fresh><UnitTestPage /></Fresh>} />
          <Route path="quiz/daily" element={<Fresh><DailyQuizPage /></Fresh>} />
          <Route path="quiz/weak" element={<Fresh><WeakQuizPage /></Fresh>} />
          <Route path="quiz/topic/:topicId" element={<Fresh><TopicQuizPage /></Fresh>} />
          <Route path="games/:gameId" element={<Fresh><GamePlayPage /></Fresh>} />
          <Route path="exam/run" element={<Fresh><ExamRunPage /></Fresh>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </MotionConfig>
  );
}
