import { Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  MAX_CSV_BYTES,
  parseCustomText,
  parseDelimitedRows,
  type TokenizeMode,
} from '../../../core/sets/customTextParser'
import { STARTER_LEXICON } from '../../../data/lexiconFixture'
import { studyRepository } from '../../../database/repositories/studyRepository'
import { cn } from '../../../utils/cn'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

export function KnownImportPage() {
  const script = useWritingDemoStore((s) => s.scriptSystem)
  const [rawText, setRawText] = useState('')
  const [mode, setMode] = useState<TokenizeMode>('char')
  const [resultMsg, setResultMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const preview = useMemo(() => parseCustomText(rawText, mode), [rawText, mode])
  const allToMark = [...preview.validTokens, ...preview.missingStrokeTokens]

  const handleFileUpload = async (file: File | undefined) => {
    setErrorMsg(null)
    if (!file) return
    if (file.size > MAX_CSV_BYTES) {
      setErrorMsg('Tệp vượt giới hạn 2 MB.')
      return
    }
    const text = await file.text()
    const delimiter = file.name.toLowerCase().endsWith('.tsv') ? '\t' : ','
    const rows = parseDelimitedRows(text, delimiter)
    // Pick column 0 values (skipping header if not Han characters)
    const terms = rows.map((r) => r[0] ?? '').filter(Boolean)
    setRawText(terms.join(', '))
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
    setResultMsg(
      `Đã khai báo mới ${res.declared} mục (bỏ qua ${res.skippedAlreadyKnown} mục đã biết trước đó). Không cộng mục tiêu học mới hay streak.`,
    )
    setRawText('')
  }

  return (
    <PageShell title="Khai báo chữ/từ đã biết" backTo="/home">
      <div className="space-y-4">
        <Card className="space-y-2 text-[13.5px] leading-relaxed text-[var(--qz-text-secondary)]">
          <p>
            Dùng khi bạn đã biết sẵn một số chữ/từ. Các mục khai báo được xếp cấp 1 ôn vào ngày mai,{' '}
            <strong>không tạo lượt học giả và không cộng streak mục tiêu</strong>. (Khác hoàn toàn với khôi phục sao lưu JSON.)
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2 text-[12.5px]">
              <button
                type="button"
                onClick={() => setMode('char')}
                className={cn(
                  'cursor-pointer rounded-full border px-3 py-1',
                  mode === 'char'
                    ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                    : 'border-[var(--qz-border)]',
                )}
              >
                Từng chữ
              </button>
              <button
                type="button"
                onClick={() => setMode('word')}
                className={cn(
                  'cursor-pointer rounded-full border px-3 py-1',
                  mode === 'word'
                    ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                    : 'border-[var(--qz-border)]',
                )}
              >
                Theo từ / cụm từ
              </button>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-1.5 text-[13px] font-medium hover:bg-[var(--qz-surface-muted)]">
              <Upload size={14} />
              <span>Chọn CSV/TSV</span>
              <input
                type="file"
                accept=".csv,.tsv,.txt"
                className="hidden"
                onChange={(e) => void handleFileUpload(e.target.files?.[0])}
              />
            </label>
          </div>

          <textarea
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Dán chữ hoặc từ vào đây: 一, 十, 人, 你好..."
            className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-3 text-[14px]"
          />

          {rawText.trim() && (
            <div className="space-y-1 rounded-[12px] bg-[var(--qz-surface-muted)] p-3 text-[12.5px]">
              <div>
                <strong>Hợp lệ có nét:</strong> {preview.validTokens.length}
              </div>
              <div>
                <strong>Thiếu nét cục bộ (sẽ chặn khi đến hạn):</strong>{' '}
                {preview.missingStrokeTokens.length}
              </div>
              <div>
                <strong>Trùng lặp:</strong> {preview.duplicateCount}
              </div>
              <div>
                <strong>Không hợp lệ:</strong> {preview.invalidTokens.length}
              </div>
            </div>
          )}

          {errorMsg && <p className="text-[13px] text-[var(--qz-error)]">{errorMsg}</p>}
          {resultMsg && <p className="text-[13px] text-[var(--qz-success)]">{resultMsg}</p>}

          <div className="flex justify-end">
            <Button
              variant="primary"
              disabled={allToMark.length === 0}
              onClick={() => void handleCommit()}
            >
              Xác nhận khai báo ({allToMark.length})
            </Button>
          </div>
        </Card>
      </div>
    </PageShell>
  )
}
