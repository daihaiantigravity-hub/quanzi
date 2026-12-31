import { History } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageShell } from '../../../components/layout/PageShell'
import { Card } from '../../../components/ui/Card'
import { getStudyItemById } from '../../../data/basicSet'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type { CommittedAttemptRecord } from '../../../types/domain.types'

export function HistoryPage() {
  const { t, i18n } = useTranslation()
  const [attempts, setAttempts] = useState<CommittedAttemptRecord[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    studyRepository
      .listAttempts()
      .then((rows) => {
        if (cancelled) return
        setAttempts([...rows].sort((a, b) => b.committedAt - a.committedAt))
        setLoaded(true)
      })
      .catch(() => {
        if (!cancelled) setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <PageShell title={t('history.title')} backTo="/home">
      {!loaded ? (
        <Card className="py-8 text-center text-[14px] text-[var(--qz-text-secondary)]">
          {t('history.loading')}
        </Card>
      ) : attempts.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 py-12 text-center">
          <History size={28} className="text-[var(--qz-text-secondary)]" />
          <div className="text-[15.5px] font-semibold">{t('history.emptyTitle')}</div>
          <p className="max-w-[260px] text-[13.5px] text-[var(--qz-text-secondary)]">
            {t('history.emptyDescription')}
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {attempts.map((att) => {
            const item = getStudyItemById(att.itemId)
            const text = item ? item.simplified : att.glyphs.join('')
            const d = new Date(att.committedAt)
            const date = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
              hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric',
            }).format(d)
            return (
              <Card key={`${att.sessionId}-${att.attemptId}`} className="flex items-center justify-between gap-3 p-3.5">
                <div className="flex items-center gap-3">
                  <span className="qz-hanzi-serif flex h-11 min-w-11 items-center justify-center rounded-[10px] bg-[var(--qz-surface-muted)] px-2 text-[22px] font-semibold">
                    {text}
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold">
                      {t(`progress.modeLabel.${att.mode}`)} ·{' '}
                      <span
                        className={
                          att.verdict === 'correct'
                            ? 'text-[var(--qz-success)]'
                            : 'text-[var(--qz-error)]'
                        }
                      >
                        {t(`progress.verdictLabel.${att.verdict}`)}
                      </span>
                    </div>
                    <div className="text-[12px] text-[var(--qz-text-secondary)]">
                      {date} · {t('progress.mistakesLabel', { count: att.mistakeCount })}
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </PageShell>
  )
}
