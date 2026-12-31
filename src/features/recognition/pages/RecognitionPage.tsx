import { CheckCircle2, PenTool, RotateCw, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getLocalizedMeaning } from '../../../core/i18n/meaning'
import { useNavigate } from 'react-router-dom'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { BASIC_SET } from '../../../data/basicSet'
import {
  lexiconToCardId,
  STARTER_LEXICON,
  type LexiconEntry,
} from '../../../data/lexiconFixture'
import { studyRepository } from '../../../database/repositories/studyRepository'
import { cn } from '../../../utils/cn'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

interface QuizQuestion {
  entry: LexiconEntry
  kind: 'r1_char_to_meaning' | 'r2_prompt_to_char'
  options: LexiconEntry[]
}

function buildQuestions(entries: ReadonlyArray<LexiconEntry>, count = 8): QuizQuestion[] {
  const pool = entries.filter((e) => e.meaningVi.trim().length > 0)
  const limited = pool.slice(0, Math.min(count, pool.length))

  return limited.map((entry, idx) => {
    const kind: QuizQuestion['kind'] = idx % 2 === 0 ? 'r1_char_to_meaning' : 'r2_prompt_to_char'
    const distractors = pool
      .filter((c) => c.entryId !== entry.entryId && c.simplified !== entry.simplified && c.meaningVi !== entry.meaningVi)
      .slice(0, 3)

    // Rotate options deterministically so answer isn't always option 0
    const combined = [entry, ...distractors]
    const shift = idx % combined.length
    const options = [...combined.slice(shift), ...combined.slice(0, shift)]
    return { entry, kind, options }
  })
}

/**
 * Recognition quiz (PR6 §6.4 F6-B / T85):
 * Strictly isolated in `recognitionAttempts` — does NOT touch writing SRS, goals, or Most Missed.
 */
export function RecognitionPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const script = useWritingDemoStore((s) => s.scriptSystem)

  const questions = useMemo(() => buildQuestions(STARTER_LEXICON, 8), [])
  const [index, setIndex] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [results, setResults] = useState<Array<{ correct: boolean; skipped: boolean }>>([])
  const [finished, setFinished] = useState(false)

  const current = questions[index]

  const handleAnswer = async (entryId: string) => {
    if (!current || selectedId !== null) return
    setSelectedId(entryId)
    const correct = entryId === current.entry.entryId
    setResults((prev) => [...prev, { correct, skipped: false }])
    await studyRepository.saveRecognitionAttempt({
      id: `rec-${Date.now().toString(36)}-${index}`,
      cardId: lexiconToCardId(current.entry, script),
      kind: current.kind,
      correct,
      skipped: false,
      committedAt: Date.now(),
    })
  }

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
    setSelectedId(null)
  }

  const handleSkip = async () => {
    if (!current) return
    setResults((prev) => [...prev, { correct: false, skipped: true }])
    await studyRepository.saveRecognitionAttempt({
      id: `rec-skip-${Date.now().toString(36)}-${index}`,
      cardId: lexiconToCardId(current.entry, script),
      kind: current.kind,
      correct: false,
      skipped: true,
      committedAt: Date.now(),
    })
    handleNext()
  }

  const handlePracticeCurrent = async (entry: LexiconEntry) => {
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

  if (finished) {
    const answered = results.filter((r) => !r.skipped)
    const correctCount = answered.filter((r) => r.correct).length
    const skippedCount = results.filter((r) => r.skipped).length
    const rate = answered.length > 0 ? Math.round((correctCount / answered.length) * 100) : null

    return (
      <PageShell title={t('recognition.title')} backTo="/home">
        <Card className="space-y-5 py-6 text-center">
          <div className="qz-tabular text-[44px] font-bold leading-none">
            {rate === null ? '—' : `${rate}%`}
          </div>
          <p className="text-[14px] text-[var(--qz-text-secondary)]">
            {t('recognition.summary', { correct: correctCount, answered: answered.length, skipped: skippedCount })}
          </p>
          <div className="flex justify-center gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setIndex(0)
                setSelectedId(null)
                setResults([])
                setFinished(false)
              }}
            >
              <RotateCw size={15} />
              <span>{t('recognition.restart')}</span>
            </Button>
            <Button variant="primary" onClick={() => navigate('/home')}>
              {t('recognition.home')}
            </Button>
          </div>
        </Card>
      </PageShell>
    )
  }

  if (!current) return null

  const activeHanzi =
    script === 'traditional' ? current.entry.traditional : current.entry.simplified
  const isAnswered = selectedId !== null
  const isCorrect = selectedId === current.entry.entryId

  return (
    <PageShell title={t('recognition.question', { current: index + 1, total: questions.length })} backTo="/home">
      <div className="flex flex-col gap-5">
        <Card className="space-y-3 py-6 text-center">
          {current.kind === 'r1_char_to_meaning' ? (
            <>
              <div className="qz-hanzi-serif text-[64px] font-normal leading-none">
                {activeHanzi}
              </div>
              <p className="pt-2 text-[13px] text-[var(--qz-text-secondary)]">
                {t('recognition.chooseMeaning')}
              </p>
            </>
          ) : (
            <>
              <div className="text-[26px] font-semibold">{current.entry.pinyinDisplay}</div>
              <div className="text-[15px] text-[var(--qz-text-secondary)]">
                {getLocalizedMeaning(current.entry, i18n.resolvedLanguage ?? i18n.language)}
              </div>
              <p className="pt-2 text-[12.5px] text-[var(--qz-text-secondary)]">
                {t('recognition.chooseCharacter')}
              </p>
            </>
          )}
        </Card>

        <div className="grid grid-cols-2 gap-3">
          {current.options.map((opt) => {
            const chosen = selectedId === opt.entryId
            const right = opt.entryId === current.entry.entryId
            const optHanzi = script === 'traditional' ? opt.traditional : opt.simplified
            return (
              <button
                key={opt.entryId}
                type="button"
                disabled={isAnswered}
                onClick={() => void handleAnswer(opt.entryId)}
                className={cn(
                  'min-h-[84px] cursor-pointer rounded-[16px] border p-3.5 text-center transition-colors disabled:cursor-default',
                  !isAnswered &&
                    'border-[var(--qz-border)] bg-[var(--qz-surface)] hover:border-[var(--qz-border-strong)] hover:bg-[var(--qz-surface-muted)]',
                  isAnswered && right && 'border-2 border-[var(--qz-success)] bg-[var(--qz-surface)]',
                  isAnswered &&
                    chosen &&
                    !right &&
                    'border-2 border-[var(--qz-error)] bg-[var(--qz-surface)]',
                  isAnswered && !right && !chosen && 'border-[var(--qz-border)] opacity-50',
                )}
              >
                {current.kind === 'r1_char_to_meaning' ? (
                  <div>
                    <div className="text-[15px] font-semibold">{opt.pinyinDisplay}</div>
                    <div className="mt-0.5 line-clamp-2 text-[12px] text-[var(--qz-text-secondary)]">
                      {getLocalizedMeaning(opt, i18n.resolvedLanguage ?? i18n.language)}
                    </div>
                  </div>
                ) : (
                  <div className="qz-hanzi-serif text-[32px] font-normal">{optHanzi}</div>
                )}
              </button>
            )
          })}
        </div>

        {isAnswered && (
          <Card className="space-y-3 py-5">
            <div className="flex items-center gap-2 font-semibold">
              {isCorrect ? (
                <>
                  <CheckCircle2 size={18} className="text-[var(--qz-success)]" />
                  <span className="text-[var(--qz-success)]">{t('recognition.correct')}</span>
                </>
              ) : (
                <>
                  <XCircle size={18} className="text-[var(--qz-error)]" />
                  <span className="text-[var(--qz-error)]">
                    {t('recognition.answer', { character: activeHanzi, pinyin: current.entry.pinyinDisplay })}
                  </span>
                </>
              )}
            </div>
            <div className="text-[13px] text-[var(--qz-text-secondary)]">
              {t('recognition.hanViet')}: {current.entry.hanViet}
              {current.entry.radical ? ` · ${t('recognition.radical')}: ${current.entry.radical} (${current.entry.radicalNameVi})` : ''}
              {current.entry.structure ? ` · ${t('recognition.structure')}: ${current.entry.structure}` : ''}
            </div>
            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void handlePracticeCurrent(current.entry)}
              >
                <PenTool size={14} />
                <span>{t('recognition.practice')}</span>
              </Button>
              <Button size="sm" variant="primary" onClick={handleNext}>
                {index + 1 >= questions.length ? t('recognition.result') : t('recognition.next')}
              </Button>
            </div>
          </Card>
        )}

        {!isAnswered && (
          <div className="flex justify-end pt-1">
            <Button size="sm" variant="ghost" onClick={() => void handleSkip()}>
              {t('recognition.skip')}
            </Button>
          </div>
        )}
      </div>
    </PageShell>
  )
}
