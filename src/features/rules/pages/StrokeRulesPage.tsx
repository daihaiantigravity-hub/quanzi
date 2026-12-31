import HanziWriter, { type CharacterJson } from 'hanzi-writer'
import { ChevronLeft, ChevronRight, PenTool, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { loadLocalStrokeData } from '../../../core/stroke-engine/strokeDataLoader'
import { BASIC_SET } from '../../../data/basicSet'
import { STROKE_RULES } from '../../../data/lexiconFixture'
import { studyRepository } from '../../../database/repositories/studyRepository'
import { cn } from '../../../utils/cn'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

/**
 * Read-only Stroke Order Rules & Step Viewer (PR6 §6.4 F6-C / T86).
 * Uses local Hanzi Writer data exclusively — never records SRS progress or fake attempts.
 */
export function StrokeRulesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const script = useWritingDemoStore((s) => s.scriptSystem)
  const hostRef = useRef<HTMLDivElement | null>(null)
  const writerRef = useRef<HanziWriter | null>(null)

  const [activeRuleId, setActiveRuleId] = useState(STROKE_RULES[0].id)
  const [strokeCount, setStrokeCount] = useState(0)
  const [stepIdx, setStepIdx] = useState(0)
  const [speed, setSpeed] = useState(1)

  const activeRule = STROKE_RULES.find((r) => r.id === activeRuleId) ?? STROKE_RULES[0]

  useEffect(() => {
    let cancelled = false
    const host = hostRef.current
    if (!host) return
    host.innerHTML = ''

    void loadLocalStrokeData(activeRule.exampleChar).then((data) => {
      if (cancelled || !hostRef.current) return
      setStrokeCount(data.strokes.length)
      setStepIdx(0)

      const writer = HanziWriter.create(hostRef.current, activeRule.exampleChar, {
        width: 240,
        height: 240,
        padding: 18,
        renderer: 'svg',
        showOutline: true,
        showCharacter: false,
        strokeAnimationSpeed: speed,
        delayBetweenStrokes: Math.round(350 / speed),
        strokeColor: '#111111',
        outlineColor: '#D8D4CA',
        highlightColor: '#A33B32',
        charDataLoader: (ch, onLoad, onError) => {
          void loadLocalStrokeData(ch)
            .then((d) => onLoad(d as CharacterJson))
            .catch(onError)
        },
      })
      writerRef.current = writer
      void writer.animateCharacter()
    })

    return () => {
      cancelled = true
      writerRef.current = null
      if (host) host.innerHTML = ''
    }
  }, [activeRule.exampleChar, speed])

  const handleAnimateAll = () => {
    if (!writerRef.current) return
    void writerRef.current.animateCharacter()
  }

  const handleStep = (next: number) => {
    if (!writerRef.current || strokeCount === 0) return
    const clamped = Math.max(0, Math.min(strokeCount - 1, next))
    setStepIdx(clamped)
    void writerRef.current.animateStroke(clamped)
  }

  const handlePracticeExample = async () => {
    const sessionId = `practice-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    await studyRepository.createSession({
      sessionId,
      mode: 'practice',
      setId: BASIC_SET.id,
      queue: [`basic-${activeRule.exampleChar}`],
      script,
    })
    navigate(`/study/${sessionId}`)
  }

  return (
    <PageShell title={t('strokeRules.title')} backTo="/home">
      <div className="flex flex-col gap-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {STROKE_RULES.map((rule) => (
            <button
              key={rule.id}
              type="button"
              onClick={() => setActiveRuleId(rule.id)}
              className={cn(
                'flex shrink-0 cursor-pointer items-center gap-2 rounded-[12px] border px-3 py-2 text-[13px] font-medium',
                rule.id === activeRule.id
                  ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                  : 'border-[var(--qz-border)] bg-[var(--qz-surface)] hover:bg-[var(--qz-surface-muted)]',
              )}
            >
              <span className="qz-hanzi-serif text-[18px]">{rule.exampleChar}</span>
              <span className="whitespace-nowrap">{t(`strokeRules.items.${rule.id}.title`, { defaultValue: rule.titleVi })}</span>
            </button>
          ))}
        </div>

        <Card className="space-y-4">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="relative h-[240px] w-[240px] shrink-0 overflow-hidden rounded-[12px] border border-[var(--qz-grid-outer)] bg-[var(--qz-surface-elevated)]">
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                <line x1="50" y1="0" x2="50" y2="100" stroke="var(--qz-grid)" strokeWidth="0.6" />
                <line x1="0" y1="50" x2="100" y2="50" stroke="var(--qz-grid)" strokeWidth="0.6" />
              </svg>
              <div ref={hostRef} className="relative z-10 h-full w-full" />
            </div>

            <div className="flex-1 space-y-2.5 text-center sm:text-left">
              <h2 className="text-[20px] font-bold">{t(`strokeRules.items.${activeRule.id}.title`, { defaultValue: activeRule.titleVi })}</h2>
              <p className="text-[14px] leading-relaxed text-[var(--qz-text)]">
                {t(`strokeRules.items.${activeRule.id}.desc`, { defaultValue: activeRule.descVi })}
              </p>
              <p className="text-[12.5px] text-[var(--qz-text-secondary)]">
                {t(`strokeRules.items.${activeRule.id}.note`, { defaultValue: activeRule.noteVi })}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2 sm:justify-start">
                <Button size="sm" variant="primary" onClick={handleAnimateAll}>
                  <Play size={14} />
                  <span>{t('strokeRules.replay')}</span>
                </Button>
                <Button size="sm" variant="secondary" onClick={() => handleStep(stepIdx - 1)}>
                  <ChevronLeft size={15} />
                </Button>
                <span className="qz-tabular text-[13px] font-medium">
                  {t('strokeRules.strokeCount', { current: strokeCount > 0 ? stepIdx + 1 : 0, total: strokeCount })}
                </span>
                <Button size="sm" variant="secondary" onClick={() => handleStep(stepIdx + 1)}>
                  <ChevronRight size={15} />
                </Button>
                <select
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  aria-label={t('strokeRules.speed')}
                  className="rounded-[8px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-2 py-1.5 text-[12.5px]"
                >
                  <option value={0.5}>0.5x</option>
                  <option value={1}>1x</option>
                  <option value={1.5}>1.5x</option>
                  <option value={2}>2x</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2 sm:justify-start">
                <Button size="sm" variant="secondary" onClick={() => void handlePracticeExample()}>
                  <PenTool size={14} />
                  <span>{t('strokeRules.practice', { character: activeRule.exampleChar })}</span>
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleStep(0)}>
                  <RotateCcw size={14} />
                  <span>{t('strokeRules.firstStroke')}</span>
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </PageShell>
  )
}
