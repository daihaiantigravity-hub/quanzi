import { History } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageShell } from '../../../components/layout/PageShell'
import { Card } from '../../../components/ui/Card'
import { getStudyItemById } from '../../../data/basicSet'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type { CommittedAttemptRecord } from '../../../types/domain.types'

function modeLabel(mode: CommittedAttemptRecord['mode']): string {
  switch (mode) {
    case 'learn':
      return 'Học mới'
    case 'review':
      return 'Ôn tập'
    case 'practice':
      return 'Luyện tập'
    case 'endless':
      return 'Luyện tự do'
    case 'tutorial':
      return 'Hướng dẫn'
  }
}

export function HistoryPage() {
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
    <PageShell title="Lịch sử luyện" backTo="/home">
      {!loaded ? (
        <Card className="py-8 text-center text-[14px] text-[var(--qz-text-secondary)]">
          Đang tải...
        </Card>
      ) : attempts.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 py-12 text-center">
          <History size={28} className="text-[var(--qz-text-secondary)]" />
          <div className="text-[15.5px] font-semibold">Chưa có phiên luyện nào</div>
          <p className="max-w-[260px] text-[13.5px] text-[var(--qz-text-secondary)]">
            Bắt đầu luyện viết để xem lịch sử các chữ bạn đã hoàn thành tại đây.
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {attempts.map((att) => {
            const item = getStudyItemById(att.itemId)
            const text = item ? item.simplified : att.glyphs.join('')
            const d = new Date(att.committedAt)
            const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · ${d.getDate()}/${d.getMonth() + 1}`
            return (
              <Card key={`${att.sessionId}-${att.attemptId}`} className="flex items-center justify-between gap-3 p-3.5">
                <div className="flex items-center gap-3">
                  <span className="qz-hanzi-serif flex h-11 min-w-11 items-center justify-center rounded-[10px] bg-[var(--qz-surface-muted)] px-2 text-[22px] font-semibold">
                    {text}
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold">
                      {modeLabel(att.mode)} ·{' '}
                      <span
                        className={
                          att.verdict === 'correct'
                            ? 'text-[var(--qz-success)]'
                            : 'text-[var(--qz-error)]'
                        }
                      >
                        {att.verdict === 'correct' ? 'Đúng' : att.verdict === 'forgot' ? 'Chưa nhớ' : 'Chưa đúng'}
                      </span>
                    </div>
                    <div className="text-[12px] text-[var(--qz-text-secondary)]">
                      {timeStr} · {att.mistakeCount} lỗi nét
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
