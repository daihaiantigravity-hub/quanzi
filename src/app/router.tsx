import { createBrowserRouter, Navigate } from 'react-router-dom'
import { BackupPage } from '../features/backup/pages/BackupPage'
import { DictionaryPage } from '../features/dictionary/pages/DictionaryPage'
import { HelpPage } from '../features/help/pages/HelpPage'
import { HistoryPage } from '../features/history/pages/HistoryPage'
import { HomePage } from '../features/home/pages/HomePage'
import { KnownImportPage } from '../features/known/pages/KnownImportPage'
import { OfflinePacksPage } from '../features/offline/pages/OfflinePacksPage'
import { OnboardingPage } from '../features/onboarding/pages/OnboardingPage'
import { ProfilePage } from '../features/profile/pages/ProfilePage'
import { ProgressPage } from '../features/progress/pages/ProgressPage'
import { RecognitionPage } from '../features/recognition/pages/RecognitionPage'
import { StrokeRulesPage } from '../features/rules/pages/StrokeRulesPage'
import { CustomSetEditorPage } from '../features/sets/pages/CustomSetEditorPage'
import { SetDetailPage } from '../features/sets/pages/SetDetailPage'
import { VisualConfusablesPage } from '../features/sets/pages/VisualConfusablesPage'
import { SetsPage } from '../features/sets/pages/SetsPage'
import { SettingsPage } from '../features/settings/pages/SettingsPage'
import { StudySessionPage } from '../features/study/pages/StudySessionPage'
import { WritingDemoPage } from '../features/writing/pages/WritingDemoPage'
import { WritingSessionPage } from '../features/writing/pages/WritingSessionPage'
import { RootRedirect } from './RootRedirect'
import { RouteMotion } from './RouteMotion'

export const router = createBrowserRouter([
  { element: <RouteMotion />, children: [
  { path: '/', element: <RootRedirect /> },
  { path: '/onboarding', element: <OnboardingPage /> },
  { path: '/home', element: <HomePage /> },
  { path: '/sets', element: <SetsPage /> },
  { path: '/sets/visual-confusables/:clusterId', element: <VisualConfusablesPage /> },
  { path: '/sets/visual-confusables', element: <VisualConfusablesPage /> },
  { path: '/sets/:id', element: <SetDetailPage /> },
  { path: '/sets/:id/edit', element: <CustomSetEditorPage /> },
  { path: '/progress', element: <ProgressPage /> },
  { path: '/dictionary', element: <DictionaryPage /> },
  { path: '/search', element: <DictionaryPage /> },
  { path: '/profile', element: <ProfilePage /> },
  { path: '/history', element: <HistoryPage /> },
  { path: '/help', element: <HelpPage /> },
  { path: '/known', element: <KnownImportPage /> },
  { path: '/backup', element: <BackupPage /> },
  { path: '/offline', element: <OfflinePacksPage /> },
  { path: '/recognition', element: <RecognitionPage /> },
  { path: '/rules', element: <StrokeRulesPage /> },
  { path: '/settings', element: <SettingsPage /> },
  { path: '/study/:id', element: <StudySessionPage /> },
  { path: '/session/demo', element: <WritingDemoPage /> },
  { path: '/session/:itemId', element: <WritingSessionPage /> },
  { path: '*', element: <Navigate to="/sets" replace /> },
  ] },
])
