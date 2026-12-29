import { CheckCircle2, Edit3, PenTool, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { searchLexicon } from '../../../core/dictionary/searchEngine'
import { BASIC_SET } from '../../../data/basicSet'
import { lexiconToCardId, STARTER_LEXICON, type LexiconEntry } from '../../../data/lexiconFixture'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type { ItemProgressRecord } from '../../../types/domain.types'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

export function DictionaryPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const script = useWritingDemoStore((s) => s.scriptSystem)

  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [learnedOnly, setLearnedOnly] = useState(searchParams.get('learned') === '1')
  const [isComposing, setIsComposing] = useState(false)
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [overrideMap, setOverrideMap] = useState<Map<string, string>>(new Map())

  const [editingEntry, setEditingEntry] = useState<LexiconEntry | null>(null)
  const [noteDraft, setNoteDraft] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([studyRepository.listAllProgress(), studyRepository.listOverrides()]).then(
      ([rows, overrides]) => {
        if (cancelled) return
        setProgress(rows)
        const map = new Map<string, string>()
        for (const o of overrides) {
          if (o.locale === 'vi') map.set(o.entryId, o.customMeaning)
        }
        setOverrideMap(map)
      },
    )
    return () => {
      cancelled = true
    }
  }, [])

  // Sync URL query & filter so Back/F5 preserves state (T55)
  useEffect(() => {
    if (isComposing) return
    const next: Record<string, string> = {}
    if (query.trim()) next.q = query.trim()
    if (learnedOnly) next.learned = '1'
    setSearchParams(next, { replace: true })
  }, [query, learnedOnly, isComposing, setSearchParams])

  const knownIds = useMemo(
    () =>
      new Set(
        progress
          .filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null)
          .map((p) => p.itemId),
      ),
    [progress],
  )

  const results = useMemo(() => {
    if (isComposing) return []
    if (!query.trim()) {
      return STARTER_LEXICON.filter((entry) => {
        if (!learnedOnly) return true
        return knownIds.has(lexiconToCardId(entry, script))
      }).map((entry) => ({ entry, score: 1 }))
    }
    return searchLexicon(
      STARTER_LEXICON,
      query,
      { learnedOnly, learnedIds: knownIds, script, limit: 50 },
      overrideMap,
    )
  }, [query, learnedOnly, isComposing, knownIds, script, overrideMap])

  const handlePracticeEntry = async (entry: LexiconEntry) => {
    const cardId = lexiconToCardId(entry, script)
    const sessionId = `practice-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    await studyRepository.createSession({
      sessionId,
      mode: 'practice',
      setId: BASIC_SET.id,
      queue: [cardId],
      script,
    })
    navigate(`/study/${sessionId}`)
  }

  const handleSaveNote = async () => {
    if (!editingEntry) return
    const cleaned = noteDraft.trim().slice(0, 500)
    if (!cleaned) {
      await studyRepository.deleteOverride(editingEntry.entryId, 'vi')
      const next = new Map(overrideMap)
      next.delete(editingEntry.entryId)
      setOverrideMap(next)
    } else {
      await studyRepository.saveOverride({
        entryId: editingEntry.entryId,
        locale: 'vi',
        customMeaning: cleaned,
        updatedAt: Date.now(),
      })
      const next = new Map(overrideMap)
      next.set(editingEntry.entryId, cleaned)
      setOverrideMap(next)
    }
    setEditingEntry(null)
  }

  return (
    <PageShell title="Tra cứu" backTo="/home">
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="relative flex items-center">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 text-[var(--qz-text-secondary)]"
            />
            <input
              type="text"
              value={query}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={(e) => {
                setIsComposing(false)
                setQuery(e.currentTarget.value)
              }}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm: 你好, ni hao, ni3 hao3, cảm ơn..."
              className="w-full rounded-[14px] border border-[var(--qz-border)] bg-[var(--qz-surface)] py-3 pl-10 pr-10 text-[15px]"
            />
            {query && (
              <button
                type="button"
                aria-label="Xóa tìm kiếm"
                onClick={() => setQuery('')}
                className="absolute right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-[var(--qz-surface-muted)]"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={learnedOnly}
                onChange={(e) => setLearnedOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--qz-primary)]"
              />
              <span>Chỉ hiện mục đã học / đã biết</span>
            </label>
            <span className="text-[12px] text-[var(--qz-text-secondary)]">
              Kho khởi đầu ({STARTER_LEXICON.length} mục đã xác minh)
            </span>
          </div>
        </div>

        {results.length === 0 ? (
          <Card className="space-y-2 py-8 text-center text-[14px] text-[var(--qz-text-secondary)]">
            <p>Không tìm thấy kết quả phù hợp{query ? ` cho "${query}"` : ''}.</p>
            <p className="text-[12.5px]">Thử: 你, nǐ hǎo, xing2, hang2, hoặc bỏ lọc đã học.</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {results.map(({ entry }) => {
              const cardId = lexiconToCardId(entry, script)
              const isKnown = knownIds.has(cardId)
              const customVi = overrideMap.get(entry.entryId)
              const showTradBadge = entry.simplified !== entry.traditional
              const activeText = script === 'traditional' ? entry.traditional : entry.simplified

              return (
                <Card key={entry.entryId} className="flex items-start justify-between gap-3 p-3.5">
                  <div className="flex items-start gap-3">
                    <div className="qz-hanzi-serif flex h-14 min-w-14 shrink-0 items-center justify-center rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-2 text-[28px] font-semibold">
                      {activeText}
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold">{entry.pinyinDisplay}</span>
                        {showTradBadge && (
                          <span className="rounded bg-[var(--qz-surface-muted)] px-1.5 py-0.5 text-[11px] text-[var(--qz-text-secondary)]">
                            {script === 'traditional' ? entry.simplified : entry.traditional}
                          </span>
                        )}
                        {isKnown && (
                          <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--qz-success)]">
                            <CheckCircle2 size={13} /> Đã biết
                          </span>
                        )}
                      </div>
                      <div className="text-[13px] text-[var(--qz-text)]">
                        {customVi ?? entry.meaningVi}
                        {customVi && (
                          <span className="ml-1.5 text-[11px] text-[var(--qz-accent)]">
                            (Ghi chú riêng)
                          </span>
                        )}
                      </div>
                      <div className="text-[11.5px] text-[var(--qz-text-secondary)]">
                        Hán Việt: {entry.hanViet} · {entry.meaningEn}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-1.5">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => void handlePracticeEntry(entry)}
                    >
                      <PenTool size={14} />
                      <span>Luyện</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingEntry(entry)
                        setNoteDraft(customVi ?? '')
                      }}
                    >
                      <Edit3 size={14} />
                      <span>Ghi chú</span>
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Custom meaning override dialog (plain text escaped, max 500 chars — T57) */}
      {editingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--qz-overlay)] p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingEntry(null)}
        >
          <div
            className="w-full max-w-[380px] space-y-3 rounded-[24px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[17px] font-semibold">
              Ghi chú nghĩa riêng · {editingEntry.simplified} ({editingEntry.pinyinDisplay})
            </h2>
            <p className="text-[12px] text-[var(--qz-text-secondary)]">
              Chỉ áp dụng cho mục từ này và không sửa dữ liệu gốc. Để trống rồi Lưu để quay về nghĩa mặc định.
            </p>
            <textarea
              rows={3}
              maxLength={500}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={editingEntry.meaningVi}
              className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-3 text-[14px]"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditingEntry(null)}>
                Hủy
              </Button>
              <Button variant="primary" size="sm" onClick={() => void handleSaveNote()}>
                Lưu ghi chú
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  )
}
