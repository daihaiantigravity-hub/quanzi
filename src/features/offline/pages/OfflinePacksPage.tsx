import { CheckCircle2, Download, HardDrive, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  installAndVerifyPack,
  removeInstalledPack,
  type PackInstallStatus,
} from '../../../core/offline/packService'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type { PackRegistryRecord } from '../../../types/domain.types'

interface CatalogPack {
  packId: string
  version: string
  titleVi: string
  descriptionVi: string
  manifestPath: string
  totalBytes: number
  glyphCount: number
  license: string
}

export function OfflinePacksPage() {
  const { t } = useTranslation()
  const [swState, setSwState] = useState<'unsupported' | 'not_controlled' | 'controlled'>(
    'not_controlled',
  )
  const [catalog, setCatalog] = useState<CatalogPack[]>([])
  const [installed, setInstalled] = useState<PackRegistryRecord[]>([])
  const [storageEstimate, setStorageEstimate] = useState<string>('—')
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [progressText, setProgressText] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      setSwState('unsupported')
    } else if (navigator.serviceWorker.controller) {
      setSwState('controlled')
    } else {
      setSwState('not_controlled')
    }

    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      try {
        const est = await navigator.storage.estimate()
        const usedMb = ((est.usage ?? 0) / (1024 * 1024)).toFixed(2)
        const quotaMb = ((est.quota ?? 0) / (1024 * 1024)).toFixed(0)
        setStorageEstimate(`${usedMb} MB / ${quotaMb} MB`)
      } catch {
        setStorageEstimate('—')
      }
    }

    const packs = await studyRepository.listPacks()
    setInstalled(packs)
  }, [])

  useEffect(() => {
    let cancelled = false
    const init = async () => {
      const nextSwState =
        typeof navigator === 'undefined' || !('serviceWorker' in navigator)
          ? 'unsupported'
          : navigator.serviceWorker.controller
            ? 'controlled'
            : 'not_controlled'

      let nextEstimate = '—'
      if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
        try {
          const est = await navigator.storage.estimate()
          const usedMb = ((est.usage ?? 0) / (1024 * 1024)).toFixed(2)
          const quotaMb = ((est.quota ?? 0) / (1024 * 1024)).toFixed(0)
          nextEstimate = `${usedMb} MB / ${quotaMb} MB`
        } catch {
          nextEstimate = '—'
        }
      }

      const [packs, catalogResp] = await Promise.all([
        studyRepository.listPacks(),
        fetch('/data/catalog.json').then((r) => r.json() as Promise<{ packs?: CatalogPack[] }>),
      ])
      if (cancelled) return
      setSwState(nextSwState)
      setStorageEstimate(nextEstimate)
      setInstalled(packs)
      setCatalog(catalogResp.packs ?? [])
    }

    void init().catch(() => {
      if (!cancelled) setErrorMsg(t('offline.loadError'))
    })
    return () => {
      cancelled = true
    }
  }, [])

  const handleInstall = async (pack: CatalogPack) => {
    setErrorMsg(null)
    setStatusMsg(null)
    setDownloadingId(pack.packId)
    setProgressText(`0/${pack.glyphCount}`)
    const packTitle = t(`offline.${pack.packId}.title`, { defaultValue: pack.titleVi })
    try {
      const res: PackInstallStatus = await installAndVerifyPack(pack.manifestPath, (done, total) => {
        setProgressText(`${done}/${total}`)
      })
      if (res.verified) {
        setStatusMsg(
          t('offline.installed', { installed: res.installedCount, expected: res.expectedCount, name: packTitle }),
        )
      } else {
        setErrorMsg(
          t('offline.checksum', { count: res.failedPaths.length }),
        )
      }
      await refresh()
    } catch {
      setErrorMsg(t('offline.installError'))
    } finally {
      setDownloadingId(null)
      setProgressText(null)
    }
  }

  const handleRemove = async (pack: PackRegistryRecord) => {
    await removeInstalledPack(pack.packId, pack.version)
    setStatusMsg(
      t('offline.removed', { id: pack.packId }),
    )
    await refresh()
  }

  return (
    <PageShell title={t('offline.title')} backTo="/settings">
      <div className="flex flex-col gap-4">
        <Card className="space-y-2 text-[13.5px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">{t('offline.sw')}</span>
            <span
              className={
                swState === 'controlled'
                  ? 'font-semibold text-[var(--qz-success)]'
                  : 'font-medium text-[var(--qz-text-secondary)]'
              }
            >
              {swState === 'controlled'
                ? t('offline.active')
                : swState === 'unsupported'
                  ? t('offline.unsupported')
                  : t('offline.inactive')}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[12.5px] text-[var(--qz-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <HardDrive size={14} /> {t('offline.storage')}
            </span>
            <span className="qz-tabular">{storageEstimate}</span>
          </div>
          <p className="text-[12px] leading-relaxed text-[var(--qz-text-secondary)]">
            {t('offline.note')}
          </p>
        </Card>

        {catalog.map((pack) => {
          const rec = installed.find((p) => p.packId === pack.packId && p.version === pack.version)
          const isInstalled = Boolean(rec?.verified && rec.active)
          const isBusy = downloadingId === pack.packId

          return (
            <Card key={pack.packId} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-semibold">{t(`offline.${pack.packId}.title`, { defaultValue: t('offline.packTitle') })}</h2>
                    {isInstalled && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--qz-success)]">
                        <CheckCircle2 size={14} /> {t('offline.verified')}
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-[var(--qz-text-secondary)]">{t(`offline.${pack.packId}.description`, { defaultValue: t('offline.packDescription') })}</p>
                  <div className="text-[12px] text-[var(--qz-text-secondary)]">
                    v{pack.version} · {t('offline.meta', { count: pack.glyphCount, size: (pack.totalBytes / 1024).toFixed(1) })}
                  </div>
                  <div className="text-[11.5px] text-[var(--qz-text-secondary)]">
                    {t('offline.license')}: {pack.license}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  disabled={isBusy}
                  onClick={() => void handleInstall(pack)}
                >
                  <Download size={14} />
                  <span>
                    {isBusy
                      ? t('offline.installBusy', { progress: progressText ?? '' })
                      : isInstalled
                        ? t('offline.verifyAgain')
                        : t('offline.install')}
                  </span>
                </Button>
                {rec && (
                  <Button size="sm" variant="secondary" onClick={() => void handleRemove(rec)}>
                    <Trash2 size={14} />
                    <span>{t('offline.remove')}</span>
                  </Button>
                )}
              </div>
            </Card>
          )
        })}

        {statusMsg && <p className="text-[13px] font-medium text-[var(--qz-success)]">{statusMsg}</p>}
        {errorMsg && <p className="text-[13px] font-medium text-[var(--qz-error)]">{errorMsg}</p>}
      </div>
    </PageShell>
  )
}
