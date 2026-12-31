import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import { usePreferencesStore } from '../core/preferences/preferencesStore'
import { quanziDb } from '../database/db'

export function RootRedirect() {
  const { t } = useTranslation()
  const completed = usePreferencesStore((state) => state.onboardingCompleted)
  const update = usePreferencesStore((state) => state.update)
  const [destination, setDestination] = useState<string>('checking')

  useEffect(() => {
    let cancelled = false
    if (completed) {
      void quanziDb.sessions.where('status').equals('active').reverse().sortBy('updatedAt').then((sessions) => {
        if (cancelled) return
        const tutorial = sessions.find((session) => session.mode === 'tutorial')
        setDestination(tutorial ? `/study/${tutorial.sessionId}` : '/sets')
      }).catch(() => {
        if (!cancelled) setDestination('/sets')
      })
      return
    }

    void Promise.all([
      quanziDb.sessions.count(),
      quanziDb.attempts.count(),
      quanziDb.itemProgress.count(),
      quanziDb.goals.count(),
      quanziDb.customDecks.count(),
      quanziDb.customEntries.count(),
      quanziDb.preferences.toArray(),
    ]).then(async (counts) => {
      if (cancelled) return
      const activeSessions = await quanziDb.sessions.where('status').equals('active').reverse().sortBy('updatedAt')
      const tutorial = activeSessions.find((session) => session.mode === 'tutorial')
      const [sessionCount, attemptCount, progressCount, goalCount, deckCount, entryCount, preferenceRows] = counts
      const hasExistingData =
        [sessionCount, attemptCount, progressCount, goalCount, deckCount, entryCount].some((count) => count > 0) ||
        preferenceRows.some((row) => row.key !== 'onboardingCompleted')
      if (hasExistingData) await update('onboardingCompleted', true)
      if (!cancelled) setDestination(tutorial ? `/study/${tutorial.sessionId}` : hasExistingData ? '/sets' : '/onboarding')
    }).catch(() => {
      if (!cancelled) setDestination('/onboarding')
    })
    return () => { cancelled = true }
  }, [completed, update])

  if (destination === 'checking') {
    return <div className="flex min-h-dvh items-center justify-center bg-[var(--qz-bg)] text-sm text-[var(--qz-text-secondary)]" role="status">{t('app.loading')}</div>
  }
  return <Navigate to={destination} replace />
}
