import { ArrowRight, BookOpen, RotateCw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { PageShell } from '../../../components/layout/PageShell'
import {
  buildVisualConfusableQueue,
  findVisualConfusableCluster,
  VISUAL_CONFUSABLE_CLUSTERS,
  type VisualConfusableCategory,
} from '../../../data/visualConfusables'
import { loadLocalStrokeData } from '../../../core/stroke-engine/strokeDataLoader'
import type { CharacterStrokeData } from '../../../core/stroke-engine/strokeEngine.types'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type { ItemProgressRecord, ScriptSystem } from '../../../types/domain.types'
import { getVisualConfusableCopy } from '../../../locales/visualConfusablesContent'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

const CATEGORY_META: Array<{ id: VisualConfusableCategory }> = [
  { id: 'stroke-shape' },
  { id: 'phonetic-family' },
  { id: 'structure-position' },
]

function makeSessionId(): string {
  return `confusable-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function characterForScript(simplified: string, traditional: string, script: ScriptSystem): string {
  return script === 'traditional' ? traditional : simplified
}

export function VisualConfusablesPage() {
  const { t, i18n } = useTranslation()
  const language = (i18n.resolvedLanguage ?? i18n.language).split('-')[0]
  const { clusterId } = useParams<{ clusterId?: string }>()
  const navigate = useNavigate()
  const script = useWritingDemoStore((state) => state.scriptSystem)
  const cluster = clusterId ? findVisualConfusableCluster(clusterId) : undefined
  const [category, setCategory] = useState<VisualConfusableCategory>('stroke-shape')
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [strokeData, setStrokeData] = useState<Map<string, CharacterStrokeData>>(new Map())
  const [strokesReady, setStrokesReady] = useState(false)
  const [strokeError, setStrokeError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [sessionError, setSessionError] = useState(false)

  useEffect(() => {
    studyRepository.listAllProgress().then(setProgress).catch(() => setProgress([]))
  }, [])

  useEffect(() => {
    if (!cluster) return
    let cancelled = false
    setStrokesReady(false)
    setStrokeError(false)
    const glyphs = cluster.items.map(({ item }) => characterForScript(item.simplified, item.traditional, script))
    Promise.all(glyphs.map(async (glyph) => [glyph, await loadLocalStrokeData(glyph)] as const))
      .then((rows) => {
        if (cancelled) return
        setStrokeData(new Map(rows))
        setStrokesReady(true)
      })
      .catch(() => {
        if (cancelled) return
        setStrokeError(true)
        setStrokesReady(false)
      })
    return () => { cancelled = true }
  }, [cluster, script])

  const knownIds = useMemo(
    () => new Set(progress.filter((row) => row.firstLearnedAt !== null || row.declaredKnownAt != null).map((row) => row.itemId)),
    [progress],
  )

  const startDrill = async () => {
    if (!cluster || busy || !strokesReady) return
    setBusy(true)
    setSessionError(false)
    try {
      const sessionId = makeSessionId()
      await studyRepository.createSession({
        sessionId,
        mode: 'practice',
        setId: 'visual-confusables',
        queue: buildVisualConfusableQueue(cluster.id, script),
        script,
        groupId: cluster.id,
      })
      navigate(`/study/${sessionId}`, { state: { returnTo: `/sets/visual-confusables/${cluster.id}` } })
    } catch {
      setSessionError(true)
    } finally {
      setBusy(false)
    }
  }

  if (clusterId && !cluster) {
    return (
      <PageShell title={t('confusables.title')} backTo="/sets/visual-confusables">
        <Card className="text-center text-[14px] text-[var(--qz-text-secondary)]">{t('confusables.invalidCluster')}</Card>
      </PageShell>
    )
  }

  if (!cluster) {
    const clusters = VISUAL_CONFUSABLE_CLUSTERS.filter((entry) => entry.category === category)
    const selectedMeta = CATEGORY_META.find((entry) => entry.id === category)!
    return (
      <PageShell title={t('confusables.title')} backTo="/sets">
        <div className="flex flex-col gap-5 pb-8">
          <Card className="space-y-1">
            <h2 className="m-0 text-[17px] font-semibold">{t('confusables.introTitle')}</h2>
            <p className="m-0 text-[13px] leading-relaxed text-[var(--qz-text-secondary)]">
              {t('confusables.intro')}
            </p>
          </Card>
          <div className="grid grid-cols-3 gap-2 rounded-full border border-[var(--qz-border)] bg-[var(--qz-bg)] p-1">
            {CATEGORY_META.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={category === entry.id}
                onClick={() => setCategory(entry.id)}
                className={`min-h-10 cursor-pointer rounded-full px-2 text-[12px] font-semibold transition-colors sm:text-[13px] ${category === entry.id ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]' : 'text-[var(--qz-text-secondary)]'}`}
              >
                {t(`confusables.categories.${entry.id}.title`)}
              </button>
            ))}
          </div>
          <p className="m-0 text-[13px] text-[var(--qz-text-secondary)]">
            {t(`confusables.categories.${selectedMeta.id}.description`)}
          </p>
          <div className="flex flex-col gap-3">
            {clusters.map((entry) => {
              const learned = entry.items.filter(({ item }) => knownIds.has(item.id)).length
              const copy = getVisualConfusableCopy(language, entry.id)
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => navigate(`/sets/visual-confusables/${entry.id}`)}
                  className="grid min-h-[96px] w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)] px-4 py-3 text-left transition-colors hover:bg-[var(--qz-surface-elevated)] sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-y-0"
                >
                  <span className="min-w-0">
                    <span className="mb-1 block text-[15px] font-semibold">{copy?.title ?? entry.titleVi}</span>
                    <span className="block break-words text-[13px] leading-snug text-[var(--qz-text-secondary)]">{copy?.mnemonic ?? entry.mnemonicVi}</span>
                    <span className="mt-1.5 block text-[11px] text-[var(--qz-text-secondary)]">
                      {t('confusables.learnedCount', { learned, total: entry.items.length })}
                    </span>
                  </span>
                  <span className="col-start-2 row-start-1 flex h-8 w-8 items-center justify-center justify-self-end rounded-full text-[var(--qz-text-secondary)] sm:col-start-3 sm:h-10 sm:w-10">
                    <ArrowRight size={18} />
                  </span>
                  <span className="col-span-2 flex min-w-0 items-center gap-1 overflow-hidden sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:justify-end">
                    {entry.items.map(({ item }, index) => (
                      <span key={item.id} className="flex min-w-0 items-center gap-1">
                        <span className="qz-hanzi-serif text-[clamp(20px,6vw,27px)] leading-none">
                          {characterForScript(item.simplified, item.traditional, script)}
                        </span>
                        {index < entry.items.length - 1 && <span aria-hidden="true" className="text-[10px] text-[var(--qz-text-secondary)]">·</span>}
                      </span>
                    ))}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </PageShell>
    )
  }

  const clusterCopy = getVisualConfusableCopy(language, cluster.id)

  return (
    <PageShell title={clusterCopy?.title ?? cluster.titleVi} backTo="/sets/visual-confusables">
      <div className="flex flex-col gap-5 pb-32">
        <Card className="border-[var(--qz-border-strong)] bg-[var(--qz-surface-elevated)] p-5">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--qz-text-secondary)]">{t('confusables.memoryTip')}</div>
          {cluster.rootChar && <div className="mb-1 text-[13px] text-[var(--qz-text-secondary)]">{t('confusables.root')}: <span className="qz-hanzi-serif text-[18px] text-[var(--qz-text)]">{cluster.rootChar}</span></div>}
          <p className="m-0 text-[15px] leading-relaxed">{clusterCopy?.mnemonic ?? cluster.mnemonicVi}</p>
        </Card>

        <div className={`grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3`}>
          {cluster.items.map(({ item, noteVi, highlightStrokeIndexes }) => {
            const itemCopy = clusterCopy?.items[item.simplified]
            const glyph = characterForScript(item.simplified, item.traditional, script)
            const data = strokeData.get(glyph)
            // The supplied indices describe simplified stroke order. Traditional
            // variants may have a different count and order, so leave them uncolored.
            const safeHighlightIndexes = script === 'traditional' && item.simplified !== item.traditional
              ? []
              : highlightStrokeIndexes.filter((index) => Number.isInteger(index) && index >= 0 && index < (data?.strokes.length ?? 0))
            const learned = knownIds.has(item.id) || knownIds.has(`trad-${item.traditional}`)
            return (
              <Card key={item.id} className="flex min-w-0 flex-col items-center gap-3 p-4 text-center">
                {data ? (
                  <svg viewBox="0 0 1024 1024" role="img" aria-label={safeHighlightIndexes.length ? t('confusables.highlighted', { character: glyph }) : glyph} className="h-[clamp(82px,17vw,132px)] w-[clamp(82px,17vw,132px)]">
                    <path d="M 512 96 V 928 M 96 512 H 928 M 180 180 L 844 844 M 844 180 L 180 844" fill="none" stroke="var(--qz-border)" strokeWidth="8" opacity="0.35" />
                    <g transform="translate(0 1024) scale(1 -1)">
                      {data.strokes.map((path, index) => (
                        <path key={`${glyph}-${index}`} d={path} fill={safeHighlightIndexes.includes(index) ? '#c43d32' : 'var(--qz-text)'} />
                      ))}
                    </g>
                  </svg>
                ) : (
                  <span className="qz-hanzi-serif text-[82px] leading-none">{glyph}</span>
                )}
                <div className="text-[13px] font-semibold">
                  {item.pinyin}{language === 'vi' ? ` · ${item.hanViet}` : ''}
                </div>
                <div className="min-h-10 text-[13px] leading-snug text-[var(--qz-text-secondary)]">{itemCopy?.meaning ?? item.meaningVi}</div>
                <div className="w-full rounded-[12px] bg-[var(--qz-surface-muted)] px-3 py-2.5 text-[12px] leading-relaxed text-[var(--qz-text)]">
                  {itemCopy?.note ?? noteVi}
                </div>
                {learned && <span className="text-[11px] font-medium text-[var(--qz-success)]">{t('confusables.learned')}</span>}
              </Card>
            )
          })}
        </div>

        {strokeError && (
          <Card role="alert" className="border-[var(--qz-error)] text-[13px] text-[var(--qz-error)]">
            {t('confusables.strokeUnavailable')}
          </Card>
        )}
        {sessionError && <p role="alert" className="m-0 text-center text-[13px] text-[var(--qz-error)]">{t('confusables.sessionError')}</p>}
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-[var(--qz-border)] bg-[var(--qz-bg)] px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
          <div className="mx-auto grid max-w-[620px] grid-cols-1 gap-2 sm:grid-cols-2">
            <Button variant="primary" className="rounded-full" disabled={!strokesReady || busy} onClick={() => void startDrill()}>
              <RotateCw size={16} />
              <span>{busy ? t('confusables.opening') : t('confusables.drill', { count: cluster.items.length * 2 })}</span>
            </Button>
            <Button variant="secondary" className="rounded-full" onClick={() => navigate('/sets/visual-confusables')}>
              <BookOpen size={16} />
              <span>{t('confusables.chooseAnother')}</span>
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  )
}
