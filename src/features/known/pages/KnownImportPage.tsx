import { CheckSquare, ChevronDown, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Modal } from '../../../components/ui/Modal'
import { Popover } from '../../../components/ui/Popover'
import {
  MAX_CSV_BYTES,
  parseCustomText,
  parseDelimitedRows,
} from '../../../core/sets/customTextParser'
import { STARTER_LEXICON } from '../../../data/lexiconFixture'
import { studyRepository } from '../../../database/repositories/studyRepository'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

export function KnownImportPage() {
  const { t } = useTranslation()
  const script = useWritingDemoStore((s) => s.scriptSystem)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const [knownCount, setKnownCount] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [textModalOpen, setTextModalOpen] = useState(false)
  const [rawText, setRawText] = useState('')
  const [resultMsg, setResultMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const refreshCount = () => {
    studyRepository.listAllProgress().then((rows) => {
      setKnownCount(
        rows.filter((r) => r.firstLearnedAt !== null || r.declaredKnownAt != null).length,
      )
    })
  }

  useEffect(() => {
    refreshCount()
  }, [])

  const preview = useMemo(() => parseCustomText(rawText, 'word'), [rawText])
  const allToMark = [...preview.validTokens, ...preview.missingStrokeTokens]

  const handleFileUpload = async (file: File | undefined) => {
    setErrorMsg(null)
    if (!file) return
    if (file.size > MAX_CSV_BYTES) {
      setErrorMsg(t('known.fileTooLarge'))
      return
    }
    const text = await file.text()
    const delimiter = file.name.toLowerCase().endsWith('.tsv') ? '\t' : ','
    const rows = parseDelimitedRows(text, delimiter)
    const terms = rows.map((r) => r[0] ?? '').filter(Boolean)
    setRawText(terms.join(', '))
    setTextModalOpen(true)
  }

  const handleCommit = async () => {
    if (allToMark.length === 0) return
    setErrorMsg(null)
    const itemIds = allToMark.map((tok) => {
      const lex = STARTER_LEXICON.find((e) => e.simplified === tok.text || e.traditional === tok.text)
      if (lex) {
        return lex.simplified === tok.text ? `basic-${lex.simplified}` : `trad-${lex.traditional}`
      }
      return `custom-${tok.text}`
    })
    const res = await studyRepository.declareKnownBatch({ itemIds, script })
    setResultMsg(t('known.markedResult', { declared: res.declared, skipped: res.skippedAlreadyKnown }))
    setRawText('')
    setTextModalOpen(false)
    refreshCount()
  }

  return (
    <PageShell title={t('known.title')} backTo="/home">
      <div className="flex flex-col items-center space-y-5 py-8 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--qz-surface-muted)] text-[var(--qz-text)]">
          <CheckSquare size={28} />
        </span>

        <div className="space-y-2">
          <h2 className="text-[20px] font-bold">{t('known.importKnown')}</h2>
          <p className="max-w-[300px] text-[14px] leading-relaxed text-[var(--qz-text-secondary)]">
            {t('known.description')}
          </p>
        </div>

        <div className="relative">
          <Button
            variant="primary"
            className="rounded-full px-7"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span>{t('known.import')}</span>
            <ChevronDown size={16} />
          </Button>
          <Popover open={menuOpen} onClose={() => setMenuOpen(false)} align="left" className="min-w-[210px]">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                setTextModalOpen(true)
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 py-2.5 text-left text-[14px] font-medium hover:bg-[var(--qz-surface-muted)]"
            >
              {t('known.importText')}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                fileRef.current?.click()
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 py-2.5 text-left text-[14px] font-medium hover:bg-[var(--qz-surface-muted)]"
            >
              <Upload size={15} />
              <span>{t('known.importFile')}</span>
            </button>
          </Popover>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.tsv,.txt"
            className="hidden"
            onChange={(e) => void handleFileUpload(e.target.files?.[0])}
          />
        </div>

        <div className="text-[13.5px] font-medium text-[var(--qz-text-secondary)]">
          {t('known.count', { count: knownCount })}
        </div>

        {resultMsg && (
          <Card className="w-full max-w-[360px] text-[13.5px] text-[var(--qz-success)]">
            {resultMsg}
          </Card>
        )}
        {errorMsg && (
          <Card className="w-full max-w-[360px] text-[13.5px] text-[var(--qz-error)]">
            {errorMsg}
          </Card>
        )}
      </div>

      <Modal
        open={textModalOpen}
        onClose={() => setTextModalOpen(false)}
        title={t('known.importKnown')}
        showCloseButton
        maxWidthClass="max-w-[400px]"
      >
        <div className="space-y-3">
          <textarea
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={t('known.placeholder')}
            className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-3 text-[14px]"
          />
          {rawText.trim() && (
            <div className="rounded-[10px] bg-[var(--qz-surface-muted)] px-3 py-2 text-[12.5px]">
              {t('known.found', { count: allToMark.length })}
              {preview.duplicateCount > 0 ? ` · ${t('known.duplicates', { count: preview.duplicateCount })}` : ''}.
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setTextModalOpen(false)}>
              {t('known.cancel')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={allToMark.length === 0}
              onClick={() => void handleCommit()}
            >
              {t('known.import')} ({allToMark.length})
            </Button>
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}
