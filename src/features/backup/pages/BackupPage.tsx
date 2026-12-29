import { Copy, Download, ShieldAlert, Upload } from 'lucide-react'
import { useState } from 'react'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  exportBackupPayload,
  restoreBackupAtomic,
  validateBackupJson,
  type BackupCounts,
  type QuanziBackupPayload,
} from '../../../core/backup/backupService'
import { DEFAULT_STUDY_TIMEZONE } from '../../../core/srs/studyCalendar'
import { quanziDb } from '../../../database/db'
import { studyRepository } from '../../../database/repositories/studyRepository'

function formatFilename(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `quanzi-backup-${y}${m}${day}-${hh}${mm}.json`
}

export function BackupPage() {
  const [exportText, setExportText] = useState('')
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [importText, setImportText] = useState('')
  const [preview, setPreview] = useState<{ payload: QuanziBackupPayload; counts: BackupCounts } | null>(null)
  const [resetConfirmText, setResetConfirmText] = useState('')

  const handleExportDownload = async () => {
    setErrorMsg(null)
    const payload = await exportBackupPayload(quanziDb, DEFAULT_STUDY_TIMEZONE)
    const json = JSON.stringify(payload, null, 2)
    setExportText(json)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = formatFilename()
    a.click()
    URL.revokeObjectURL(url)
    setStatusMsg('Đã tạo bản sao lưu JSON thành công (không bao gồm dữ liệu nét tĩnh).')
  }

  const handleCopyText = async () => {
    const payload = await exportBackupPayload(quanziDb, DEFAULT_STUDY_TIMEZONE)
    const json = JSON.stringify(payload, null, 2)
    setExportText(json)
    try {
      await navigator.clipboard.writeText(json)
      setStatusMsg('Đã sao chép bản sao lưu vào clipboard.')
    } catch {
      setStatusMsg('Không truy cập được clipboard — hãy chọn toàn bộ ô văn bản bên dưới để chép thủ công.')
    }
  }

  const handleValidateImport = (text: string) => {
    setErrorMsg(null)
    setStatusMsg(null)
    setImportText(text)
    const res = validateBackupJson(text)
    if (!res.ok) {
      setPreview(null)
      setErrorMsg(res.error)
      return
    }
    setPreview({ payload: res.payload, counts: res.counts })
  }

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return
    const text = await file.text()
    handleValidateImport(text)
  }

  const handleRestoreAtomic = async () => {
    if (!preview) return
    try {
      await restoreBackupAtomic(quanziDb, preview.payload)
      setPreview(null)
      setImportText('')
      setStatusMsg('Đã khôi phục toàn bộ dữ liệu học thành công.')
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Khôi phục thất bại (đã giữ nguyên dữ liệu cũ): ${err.message}`
          : 'Khôi phục thất bại.',
      )
    }
  }

  const handleResetAll = async () => {
    if (resetConfirmText.trim() !== 'QUANZI') return
    await studyRepository.resetAllUserStores()
    setResetConfirmText('')
    setStatusMsg('Đã xóa toàn bộ dữ liệu người học cục bộ (giữ nguyên gói nét tĩnh).')
  }

  return (
    <PageShell title="Sao lưu & khôi phục" backTo="/settings">
      <div className="space-y-4">
        <Card className="space-y-3">
          <h2 className="text-[16px] font-semibold">Xuất bản sao lưu</h2>
          <p className="text-[13px] text-[var(--qz-text-secondary)]">
            Gồm tiến độ SRS, lịch sử học, mục tiêu, bộ chữ cá nhân, thư mục và ghi chú riêng. Không kèm dữ liệu nét tĩnh.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={() => void handleExportDownload()}>
              <Download size={15} />
              <span>Tải tệp JSON</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => void handleCopyText()}>
              <Copy size={15} />
              <span>Sao chép văn bản</span>
            </Button>
          </div>
          {exportText && (
            <textarea
              readOnly
              rows={5}
              value={exportText}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-2 font-mono text-[11.5px]"
            />
          )}
        </Card>

        <Card className="space-y-3">
          <h2 className="text-[16px] font-semibold">Khôi phục từ sao lưu</h2>
          <p className="text-[13px] text-[var(--qz-text-secondary)]">
            Kiểm tra hợp lệ schemaVersion trước khi ghi. Nếu tệp lỗi hoặc mới hơn phiên bản ứng dụng, dữ liệu cũ sẽ được giữ nguyên tuyệt đối.
          </p>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2 text-[13px] font-medium hover:bg-[var(--qz-surface-muted)]">
            <Upload size={15} />
            <span>Chọn tệp sao lưu .json</span>
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => void handleFileChange(e.target.files?.[0])}
            />
          </label>
          <textarea
            rows={4}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Hoặc dán nội dung JSON sao lưu vào đây..."
            className="w-full rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-2.5 font-mono text-[12px]"
          />
          <Button
            size="sm"
            variant="secondary"
            disabled={!importText.trim()}
            onClick={() => handleValidateImport(importText)}
          >
            Kiểm tra dữ liệu trước khi khôi phục
          </Button>

          {preview && (
            <div className="space-y-2 rounded-[12px] border border-[var(--qz-warning)] bg-[var(--qz-surface-muted)] p-3 text-[13px]">
              <div className="font-semibold">
                Xem trước (schema v{preview.payload.schemaVersion} · thay thế toàn bộ dữ liệu học hiện tại)
              </div>
              <ul className="space-y-0.5 text-[12.5px]">
                <li>• Tiến độ thẻ: {preview.counts.itemProgress}</li>
                <li>• Lượt học đã chốt: {preview.counts.attempts}</li>
                <li>• Bộ cá nhân: {preview.counts.customDecks} · Thư mục: {preview.counts.folders}</li>
                <li>• Mục tiêu: {preview.counts.goals} · Ghi chú riêng: {preview.counts.overrides}</li>
              </ul>
              <div className="flex justify-end gap-2 pt-1">
                <Button size="sm" variant="secondary" onClick={() => setPreview(null)}>
                  Hủy
                </Button>
                <Button size="sm" variant="danger" onClick={() => void handleRestoreAtomic()}>
                  Xác nhận ghi đè & khôi phục
                </Button>
              </div>
            </div>
          )}
        </Card>

        {statusMsg && <p className="text-[13px] font-medium text-[var(--qz-success)]">{statusMsg}</p>}
        {errorMsg && <p className="text-[13px] font-medium text-[var(--qz-error)]">{errorMsg}</p>}

        {/* Isolated Danger Zone */}
        <Card className="space-y-3 border-[var(--qz-error)]">
          <div className="flex items-center gap-2 text-[var(--qz-error)]">
            <ShieldAlert size={18} />
            <h2 className="text-[15px] font-semibold">Vùng nguy hiểm · Xóa dữ liệu học</h2>
          </div>
          <p className="text-[12.5px] text-[var(--qz-text-secondary)]">
            Hành động này xóa toàn bộ tiến độ SRS, lịch sử và bộ cá nhân trên trình duyệt này. Nhập <code>QUANZI</code> để xác nhận.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={resetConfirmText}
              onChange={(e) => setResetConfirmText(e.target.value)}
              placeholder="Nhập QUANZI"
              className="flex-1 rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2 text-[13.5px]"
            />
            <Button
              size="sm"
              variant="danger"
              disabled={resetConfirmText.trim() !== 'QUANZI'}
              onClick={() => void handleResetAll()}
            >
              Xóa dữ liệu
            </Button>
          </div>
        </Card>
      </div>
    </PageShell>
  )
}
