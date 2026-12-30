import { CheckCircle2, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageShell } from '../../../components/layout/PageShell'
import { Card } from '../../../components/ui/Card'
import { searchLexicon } from '../../../core/dictionary/searchEngine'
import { BASIC_SET, isItemDataAvailable } from '../../../data/basicSet'
import { compactToLexiconEntry, loadFullLexicon } from '../../../data/hskCatalog'
import {
  lexiconToCardId,
  lexiconToPracticeItem,
  STARTER_LEXICON,
  type LexiconEntry,
} from '../../../data/lexiconFixture'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type { ItemProgressRecord } from '../../../types/domain.types'
import { CharacterPreviewModal } from '../../sets/components/CharacterPreviewModal'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

export function DictionaryPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const script = useWritingDemoStore((s) => s.scriptSystem)
  const showHanViet = useWritingDemoStore((s) => s.showHanViet)

  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [learnedOnly, setLearnedOnly] = useState(searchParams.get('learned') === '1')
  const [isComposing, setIsComposing] = useState(false)
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [overrideMap, setOverrideMap] = useState<Map<string, string>>(new Map())
  const [fullEntries, setFullEntries] = useState<LexiconEntry[]>(STARTER_LEXICON)
  const [selectedEntry, setSelectedEntry] = useState<LexiconEntry | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      studyRepository.listAllProgress(),
      studyRepository.listOverrides(),
      loadFullLexicon(),
    ]).then(([rows, overrides, hskRows]) => {
      if (cancelled) return
      setProgress(rows)
      const map = new Map<string, string>()
      for (const o of overrides) {
        if (o.locale === 'vi') map.set(o.entryId, o.customMeaning)
      }
      setOverrideMap(map)
      if (hskRows.length > 0) {
        const starterSimp = new Set(STARTER_LEXICON.map((e) => e.simplified))
        setFullEntries([
          ...STARTER_LEXICON,
          ...hskRows.filter((r) => !starterSimp.has(r.s)).map(compactToLexiconEntry),
        ])
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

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
    if (isComposing || !query.trim()) return []
    return searchLexicon(
      fullEntries,
      query,
      { learnedOnly, learnedIds: knownIds, script, limit: 50 },
      overrideMap,
    )
  }, [fullEntries, query, learnedOnly, isComposing, knownIds, script, overrideMap])

  const [starting, setStarting] = useState(false)
  const startResult = async (entry: LexiconEntry) => {
    if (starting) return
    const item = lexiconToPracticeItem(entry, script)
    if (!item || !isItemDataAvailable(item)) {
      setSelectedEntry(entry)
      return
    }
    setStarting(true)
    const sessionId = 'search-' + crypto.randomUUID()
    try {
      await studyRepository.createSession({
        sessionId,
        mode: knownIds.has(item.id) ? 'practice' : 'learn',
        setId: BASIC_SET.id,
        queue: [item.id],
        script,
      })
      navigate('/study/' + sessionId + '?' + searchParams.toString())
    } catch {
      setStarting(false)
      setSelectedEntry(entry)
    }
  }

  const selectedItem = useMemo(
    () => (selectedEntry ? lexiconToPracticeItem(selectedEntry, script) : null),
    [selectedEntry, script],
  )

  return (
    <PageShell title="Tra cứu chữ" backTo="/home">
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
              placeholder="Tìm theo Pinyin, chữ Hán hoặc nghĩa..."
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
              <span>Chỉ hiện chữ đã học</span>
            </label>
            <span className="text-[12px] text-[var(--qz-text-secondary)]">
              {fullEntries.length.toLocaleString('vi-VN')} mục
            </span>
          </div>
        </div>

        {!query.trim() ? (
          <Card className="space-y-3 py-6 text-[13.5px] text-[var(--qz-text-secondary)]">
            <p className="font-medium text-[var(--qz-text)]">Tìm theo Pinyin, chữ Hán hoặc nghĩa</p>
            <div className="space-y-1.5">
              <div>
                <strong className="text-[var(--qz-text)]">Pinyin:</strong> &quot;ni&quot;, &quot;nihao&quot;, &quot;ni3&quot;
              </div>
              <div>
                <strong className="text-[var(--qz-text)]">Chữ Hán:</strong> &quot;你&quot;, &quot;好&quot;, &quot;你好&quot;
              </div>
              <div>
                <strong className="text-[var(--qz-text)]">Nghĩa:</strong> &quot;xin chào&quot;, &quot;tốt&quot;, &quot;study&quot;
              </div>
            </div>
          </Card>
        ) : results.length === 0 ? (
          <Card className="space-y-2 py-8 text-center text-[14px] text-[var(--qz-text-secondary)]">
            <p>Không tìm thấy kết quả cho &quot;{query}&quot;.</p>
            <p className="text-[12.5px]">Thử: 你, nǐ hǎo, hello, hoặc bỏ lọc đã học.</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {results.map(({ entry }) => {
              const cardId = lexiconToCardId(entry, script)
              const isKnown = knownIds.has(cardId)
              const customVi = overrideMap.get(entry.entryId)
              const activeText = script === 'traditional' ? entry.traditional : entry.simplified

              return (
                <button
                  key={entry.entryId}
                  type="button"
                  disabled={starting} onClick={() => void startResult(entry)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-3 text-left transition-colors hover:bg-[var(--qz-surface-muted)]"
                >
                  <div className="qz-hanzi-serif flex h-14 min-w-14 shrink-0 items-center justify-center rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-2 text-[26px] font-semibold">
                    {activeText}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold">{entry.pinyinDisplay}</span>
                      {isKnown && <CheckCircle2 size={14} className="text-[var(--qz-success)]" />}
                    </div>
                    <div className="line-clamp-2 text-[13px] text-[var(--qz-text-secondary)]">
                      {customVi ?? entry.meaningVi ?? entry.meaningEn}
                    </div>
                    {showHanViet && entry.hanViet && (
                      <div className="text-[11.5px] text-[var(--qz-text-secondary)] opacity-80">
                        {entry.hanViet}
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <CharacterPreviewModal
        open={Boolean(selectedItem)}
        item={selectedItem}
        script={script}
        isLearned={selectedItem ? knownIds.has(selectedItem.id) : false}
        runnable={selectedItem ? isItemDataAvailable(selectedItem) : false}
        customMeaning={selectedEntry ? overrideMap.get(selectedEntry.entryId) : undefined}
        onClose={() => setSelectedEntry(null)}
        onStart={async (item, mode) => {
          setSelectedEntry(null)
          const sessionId = `${mode}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
          await studyRepository.createSession({
            sessionId,
            mode: mode === 'learn' ? 'learn' : 'practice',
            setId: BASIC_SET.id,
            queue: [item.id],
            script,
          })
          navigate(`/study/${sessionId}`)
        }}
      />
    </PageShell>
  )
}
