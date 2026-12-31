import { Copy, Download, ShieldAlert, Upload } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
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
  return `mingquan-backup-${y}${m}${day}-${hh}${mm}.json`
}

export function BackupPage() {
  const { t } = useTranslation()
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
    setStatusMsg(t('backup.exportSuccess'))
  }

  const handleCopyText = async () => {
    const payload = await exportBackupPayload(quanziDb, DEFAULT_STUDY_TIMEZONE)
    const json = JSON.stringify(payload, null, 2)
    setExportText(json)
    try {
      await navigator.clipboard.writeText(json)
      setStatusMsg(t('backup.copied'))
    } catch {
      setStatusMsg(t('backup.copyDenied'))
    }
  }

  const handleValidateImport = (text: string) => {
    setErrorMsg(null)
    setStatusMsg(null)
    setImportText(text)
    const res = validateBackupJson(text)
    if (!res.ok) {
      setPreview(null)
      setErrorMsg(t('backup.invalid'))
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
      setStatusMsg(t('backup.restored'))
    } catch {
      setErrorMsg(t('backup.restoreFailed'))
    }
  }

  const handleResetAll = async () => {
    if (resetConfirmText.trim() !== 'MINGQUAN') return
    await studyRepository.resetAllUserStores()
    setResetConfirmText('')
    setStatusMsg(t('backup.deleted'))
  }

  return (
    <PageShell title={t('backup.title')} backTo="/home">
      <div className="flex flex-col gap-4">
        <Card className="space-y-3">
          <h2 className="text-[16px] font-semibold">{t('backup.exportTitle')}</h2>
          <p className="text-[13px] text-[var(--qz-text-secondary)]">
            {t('backup.exportDesc')}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={() => void handleExportDownload()}>
              <Download size={15} />
              <span>{t('backup.download')}</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => void handleCopyText()}>
              <Copy size={15} />
              <span>{t('backup.copy')}</span>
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
          <h2 className="text-[16px] font-semibold">{t('backup.restoreTitle')}</h2>
          <p className="text-[13px] text-[var(--qz-text-secondary)]">
            {t('backup.restoreDesc')}
          </p>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2 text-[13px] font-medium hover:bg-[var(--qz-surface-muted)]">
            <Upload size={15} />
            <span>{t('backup.chooseFile')}</span>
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
            placeholder={t('backup.paste')}
            className="w-full rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-2.5 font-mono text-[12px]"
          />
          <Button
            size="sm"
            variant="secondary"
            disabled={!importText.trim()}
            onClick={() => handleValidateImport(importText)}
          >
            {t('backup.validate')}
          </Button>

          {preview && (
            <div className="space-y-2 rounded-[12px] border border-[var(--qz-warning)] bg-[var(--qz-surface-muted)] p-3 text-[13px]">
              <div className="font-semibold">
                {t('backup.preview')}
              </div>
              <ul className="space-y-0.5 text-[12.5px]">
                <li>• {t('backup.itemProgress')}: {preview.counts.itemProgress}</li>
                <li>• {t('backup.attempts')}: {preview.counts.attempts}</li>
                <li>• {t('backup.decks')}: {preview.counts.customDecks} · {t('backup.folders')}: {preview.counts.folders}</li>
                <li>• {t('backup.goals')}: {preview.counts.goals} · {t('backup.overrides')}: {preview.counts.overrides}</li>
              </ul>
              <div className="flex justify-end gap-2 pt-1">
                <Button size="sm" variant="secondary" onClick={() => setPreview(null)}>
                  {t('backup.cancel')}
                </Button>
                <Button size="sm" variant="danger" onClick={() => void handleRestoreAtomic()}>
                  {t('backup.restore')}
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
            <h2 className="text-[15px] font-semibold">{t('backup.dangerTitle')}</h2>
          </div>
          <p className="text-[12.5px] text-[var(--qz-text-secondary)]">
            {t('backup.dangerDesc')}
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={resetConfirmText}
              onChange={(e) => setResetConfirmText(e.target.value)}
              placeholder={t('backup.resetPlaceholder')}
              className="flex-1 rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2 text-[13.5px]"
            />
            <Button
              size="sm"
              variant="danger"
              disabled={resetConfirmText.trim() !== 'MINGQUAN'}
              onClick={() => void handleResetAll()}
            >
              {t('backup.deleteData')}
            </Button>
          </div>
        </Card>
      </div>
    </PageShell>
  )
}
