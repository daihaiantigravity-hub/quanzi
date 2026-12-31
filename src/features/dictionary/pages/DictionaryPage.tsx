import { CheckCircle2, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { PageShell } from '../../../components/layout/PageShell'
import { Card } from '../../../components/ui/Card'
import { searchLexicon } from '../../../core/dictionary/searchEngine'
import { getLocalizedMeaning } from '../../../core/i18n/meaning'
import { isItemDataAvailable } from '../../../data/basicSet'
import { compactToLexiconEntry, loadFullLexicon } from '../../../data/hskCatalog'
import {
  lexiconToCardId,
  lexiconToPracticeItem,
  STARTER_LEXICON,
  type LexiconEntry,
} from '../../../data/lexiconFixture'
import { studyRepository } from '../../../database/repositories/studyRepository'
import { usePreferencesStore } from '../../../core/preferences/preferencesStore'
import type { ItemProgressRecord } from '../../../types/domain.types'
import { CharacterPreviewModal } from '../../sets/components/CharacterPreviewModal'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

export function DictionaryPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const script = useWritingDemoStore((s) => s.scriptSystem)
  const showHanViet = usePreferencesStore((s) => s.showHanViet)

  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [learnedOnly, setLearnedOnly] = useState(searchParams.get('learned') === '1')
  const [isComposing, setIsComposing] = useState(false)
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [overrideMap, setOverrideMap] = useState<Map<string, string>>(new Map())
  const [fullEntries, setFullEntries] = useState<LexiconEntry[]>(STARTER_LEXICON)
  const [isLoadingEntries, setIsLoadingEntries] = useState(true)
  const [startError, setStartError] = useState(false)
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
      setIsLoadingEntries(false)
    }).catch(() => {
      if (!cancelled) setIsLoadingEntries(false)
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

  const selectedItem = useMemo(
    () => (selectedEntry ? lexiconToPracticeItem(selectedEntry, script) : null),
    [selectedEntry, script],
  )

  const startSelectedItem = async (item: NonNullable<typeof selectedItem>, mode: 'learn' | 'practice') => {
    setStartError(false)
    const sessionId = `dictionary-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
    try {
      await studyRepository.createSession({
        sessionId,
        mode,
        setId: 'dictionary',
        queue: [item.id],
        script,
      })
      setSelectedEntry(null)
      navigate(`/study/${sessionId}`, {
        state: { returnTo: `${location.pathname}${location.search}` },
      })
    } catch {
      setStartError(true)
    }
  }

  return (
    <PageShell title={t('dictionary.title')} backTo="/home">
      <div className="flex flex-col gap-4">
        {startError && (
          <Card role="alert" className="text-[13px] text-[var(--qz-error)]">
            {t('dictionary.startError')}
          </Card>
        )}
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
              placeholder={t('dictionary.placeholder')}
              className="w-full rounded-[14px] border border-[var(--qz-border)] bg-[var(--qz-surface)] py-3 pl-10 pr-10 text-[15px]"
            />
            {query && (
              <button
                type="button"
                aria-label={t('dictionary.clearSearch')}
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
              <span>{t('dictionary.learnedOnly')}</span>
            </label>
            <span className="text-[12px] text-[var(--qz-text-secondary)]">
              {isLoadingEntries
                ? t('dictionary.loading')
                : t('dictionary.count', { count: fullEntries.length.toLocaleString(i18n.language) })}
            </span>
          </div>
        </div>

        {!query.trim() ? (
          <Card className="space-y-3 py-6 text-[13.5px] text-[var(--qz-text-secondary)]">
            <p className="font-medium text-[var(--qz-text)]">{t('dictionary.prompt')}</p>
            <div className="space-y-1.5">
              <div>
                <strong className="text-[var(--qz-text)]">{t('dictionary.pinyin')}:</strong> &quot;ni&quot;, &quot;nihao&quot;, &quot;ni3&quot;
              </div>
              <div>
                <strong className="text-[var(--qz-text)]">{t('dictionary.hanzi')}:</strong> &quot;你&quot;, &quot;好&quot;, &quot;你好&quot;
              </div>
              <div>
                <strong className="text-[var(--qz-text)]">{t('dictionary.meaning')}:</strong> {t('dictionary.meaningExamples')}
              </div>
            </div>
          </Card>
        ) : isLoadingEntries ? (
          <Card className="py-8 text-center text-[14px] text-[var(--qz-text-secondary)]">
            {t('dictionary.loading')}
          </Card>
        ) : results.length === 0 ? (
          <Card className="space-y-2 py-8 text-center text-[14px] text-[var(--qz-text-secondary)]">
            <p>{t('dictionary.noResults', { query })}</p>
            <p className="text-[12.5px]">{t('dictionary.try')}</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {results.map(({ entry }) => {
              const cardId = lexiconToCardId(entry, script)
              const isKnown = knownIds.has(cardId)
              const customVi = overrideMap.get(entry.entryId)
              const language = (i18n.resolvedLanguage ?? i18n.language).split('-')[0]
              const meaning = customVi || getLocalizedMeaning(entry, language)
              const activeText = script === 'traditional' ? entry.traditional : entry.simplified

              return (
                <button
                  key={entry.entryId}
                  type="button"
                  onClick={() => setSelectedEntry(entry)}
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
                      {meaning}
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
        onStart={startSelectedItem}
      />
    </PageShell>
  )
}
