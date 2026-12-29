import { createBrowserRouter, Navigate } from 'react-router-dom'
import { BackupPage } from '../features/backup/pages/BackupPage'
import { DictionaryPage } from '../features/dictionary/pages/DictionaryPage'
import { HomePage } from '../features/home/pages/HomePage'
import { KnownImportPage } from '../features/known/pages/KnownImportPage'
import { OfflinePacksPage } from '../features/offline/pages/OfflinePacksPage'
import { OnboardingPage } from '../features/onboarding/pages/OnboardingPage'
import { ProgressPage } from '../features/progress/pages/ProgressPage'
import { RecognitionPage } from '../features/recognition/pages/RecognitionPage'
import { StrokeRulesPage } from '../features/rules/pages/StrokeRulesPage'
import { SetDetailPage } from '../features/sets/pages/SetDetailPage'
import { SetsPage } from '../features/sets/pages/SetsPage'
import { SettingsPage } from '../features/settings/pages/SettingsPage'
import { StudySessionPage } from '../features/study/pages/StudySessionPage'
import { WritingDemoPage } from '../features/writing/pages/WritingDemoPage'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/home" replace /> },
  { path: '/onboarding', element: <OnboardingPage /> },
  { path: '/home', element: <HomePage /> },
  { path: '/sets', element: <SetsPage /> },
  { path: '/sets/:id', element: <SetDetailPage /> },
  { path: '/progress', element: <ProgressPage /> },
  { path: '/dictionary', element: <DictionaryPage /> },
  { path: '/known', element: <KnownImportPage /> },
  { path: '/backup', element: <BackupPage /> },
  { path: '/offline', element: <OfflinePacksPage /> },
  { path: '/recognition', element: <RecognitionPage /> },
  { path: '/rules', element: <StrokeRulesPage /> },
  { path: '/settings', element: <SettingsPage /> },
  { path: '/study/:id', element: <StudySessionPage /> },
  // Isolated QA sandbox route preserved for legacy M2 links
  { path: '/session/demo', element: <WritingDemoPage /> },
  { path: '/session/:id', element: <StudySessionPage /> },
  { path: '*', element: <Navigate to="/home" replace /> },
])
