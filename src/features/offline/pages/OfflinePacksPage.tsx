import { CheckCircle2, Download, HardDrive, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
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
      if (!cancelled) setErrorMsg('Không đọc được catalog gói dữ liệu cục bộ.')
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
    try {
      const res: PackInstallStatus = await installAndVerifyPack(pack.manifestPath, (done, total) => {
        setProgressText(`${done}/${total}`)
      })
      if (res.verified) {
        setStatusMsg(
          `Đã tải và xác minh SHA-256 thành công ${res.installedCount}/${res.expectedCount} tệp nét cho "${pack.titleVi}".`,
        )
      } else {
        setErrorMsg(
          `Thiếu hoặc lỗi checksum ở ${res.failedPaths.length} tệp — chưa kích hoạt gói để tránh lỗi dữ liệu.`,
        )
      }
      await refresh()
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Tải gói thất bại.')
    } finally {
      setDownloadingId(null)
      setProgressText(null)
    }
  }

  const handleRemove = async (pack: PackRegistryRecord) => {
    await removeInstalledPack(pack.packId, pack.version)
    setStatusMsg(
      `Đã gỡ bản lưu ngoại tuyến của "${pack.packId}" (không xóa tiến độ học hay bộ cá nhân).`,
    )
    await refresh()
  }

  return (
    <PageShell title="Ngoại tuyến & gói dữ liệu" backTo="/settings">
      <div className="space-y-4">
        <Card className="space-y-2 text-[13.5px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">Trạng thái Service Worker (PWA)</span>
            <span
              className={
                swState === 'controlled'
                  ? 'font-semibold text-[var(--qz-success)]'
                  : 'font-medium text-[var(--qz-text-secondary)]'
              }
            >
              {swState === 'controlled'
                ? 'Đã kích hoạt (Production)'
                : swState === 'unsupported'
                  ? 'Trình duyệt không hỗ trợ'
                  : 'Chưa kích hoạt (chỉ chạy ở bản build production)'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[12.5px] text-[var(--qz-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <HardDrive size={14} /> Dung lượng ước tính trình duyệt
            </span>
            <span className="qz-tabular">{storageEstimate}</span>
          </div>
          <p className="text-[12px] leading-relaxed text-[var(--qz-text-secondary)]">
            Chỉ công bố sẵn sàng ngoại tuyến đối với các gói đã tải và xác minh SHA-256 ở bản build production. Xóa gói tĩnh không bao giờ xóa tiến độ học trong IndexedDB.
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
                    <h2 className="text-[16px] font-semibold">{pack.titleVi}</h2>
                    {isInstalled && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--qz-success)]">
                        <CheckCircle2 size={14} /> Đã xác minh
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-[var(--qz-text-secondary)]">{pack.descriptionVi}</p>
                  <div className="text-[12px] text-[var(--qz-text-secondary)]">
                    v{pack.version} · {pack.glyphCount} chữ · {(pack.totalBytes / 1024).toFixed(1)} KB
                  </div>
                  <div className="text-[11.5px] text-[var(--qz-text-secondary)]">
                    Giấy phép: {pack.license}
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
                      ? `Đang xác minh ${progressText ?? ''}`
                      : isInstalled
                        ? 'Kiểm tra lại SHA-256'
                        : 'Tải & xác minh gói'}
                  </span>
                </Button>
                {rec && (
                  <Button size="sm" variant="secondary" onClick={() => void handleRemove(rec)}>
                    <Trash2 size={14} />
                    <span>Gỡ bản lưu tĩnh</span>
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
