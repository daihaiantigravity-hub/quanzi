import {
  CheckSquare,
  ChevronRight,
  Database,
  Download,
  HelpCircle,
  History,
  MessageSquare,
  X,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { usePreferencesStore } from '../../core/preferences/preferencesStore'
import { registerOverlay } from '../ui/overlayStack'

export interface ProfileDrawerProps {
  open: boolean
  onClose: () => void
  onInstallApp?: () => void
  canInstallApp?: boolean
}

export function ProfileDrawer({
  open,
  onClose,
  onInstallApp,
  canInstallApp = false,
}: ProfileDrawerProps) {
  const displayName = usePreferencesStore((s) => s.profileDisplayName)
  const avatarDataUrl = usePreferencesStore((s) => s.profileAvatarDataUrl)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const token = Symbol('profile-drawer')
    return registerOverlay(token, () => onCloseRef.current())
  }, [open])

  if (!open) return null

  const initial = (displayName.trim()[0] ?? 'Q').toUpperCase()

  return (
    <div
      className="fixed inset-0 z-50 flex bg-[var(--qz-overlay)]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu hồ sơ"
        className="flex h-full w-[290px] max-w-[82vw] flex-col border-r border-[var(--qz-border)] bg-[var(--qz-bg)] text-[var(--qz-text)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--qz-border)] px-4 py-4">
          <Link
            to="/profile"
            onClick={onClose}
            className="flex min-w-0 flex-1 items-center gap-3 no-underline"
          >
            {avatarDataUrl ? (
              <img
                src={avatarDataUrl}
                alt={displayName}
                className="h-11 w-11 shrink-0 rounded-full border border-[var(--qz-border)] object-cover"
              />
            ) : (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--qz-primary)] text-[18px] font-bold text-[var(--qz-primary-contrast)]">
                {initial}
              </span>
            )}
            <div className="min-w-0">
              <div className="truncate text-[15px] font-semibold text-[var(--qz-text)]">
                {displayName}
              </div>
              <div className="text-[12px] text-[var(--qz-text-secondary)]">
                Chạm để sửa hồ sơ
              </div>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={onClose}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--qz-text-secondary)] hover:bg-[var(--qz-surface-muted)]"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <div>
            <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--qz-text-secondary)]">
              Dữ liệu & tiến độ
            </div>
            <div className="space-y-0.5">
              <Link
                to="/backup"
                onClick={onClose}
                className="flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[14.5px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
              >
                <span className="flex items-center gap-3">
                  <Database size={18} className="text-[var(--qz-text-secondary)]" />
                  <span>Sao lưu dữ liệu</span>
                </span>
                <ChevronRight size={16} className="text-[var(--qz-text-secondary)]" />
              </Link>
              <Link
                to="/history"
                onClick={onClose}
                className="flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[14.5px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
              >
                <span className="flex items-center gap-3">
                  <History size={18} className="text-[var(--qz-text-secondary)]" />
                  <span>Lịch sử luyện</span>
                </span>
                <ChevronRight size={16} className="text-[var(--qz-text-secondary)]" />
              </Link>
              <Link
                to="/known"
                onClick={onClose}
                className="flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[14.5px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
              >
                <span className="flex items-center gap-3">
                  <CheckSquare size={18} className="text-[var(--qz-text-secondary)]" />
                  <span>Đánh dấu đã học</span>
                </span>
                <ChevronRight size={16} className="text-[var(--qz-text-secondary)]" />
              </Link>
            </div>
          </div>

          <div>
            <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--qz-text-secondary)]">
              Hỗ trợ
            </div>
            <div className="space-y-0.5">
              <Link
                to="/help"
                onClick={onClose}
                className="flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[14.5px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
              >
                <span className="flex items-center gap-3">
                  <HelpCircle size={18} className="text-[var(--qz-text-secondary)]" />
                  <span>Trợ giúp</span>
                </span>
                <ChevronRight size={16} className="text-[var(--qz-text-secondary)]" />
              </Link>
              {canInstallApp && onInstallApp && (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onInstallApp()
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-2.5 text-left text-[14.5px] font-medium text-[var(--qz-text)] hover:bg-[var(--qz-surface-muted)]"
                >
                  <span className="flex items-center gap-3">
                    <Download size={18} className="text-[var(--qz-text-secondary)]" />
                    <span>Cài ứng dụng</span>
                  </span>
                </button>
              )}
              <a
                href="mailto:feedback@quanzi.app?subject=Góp%20ý%20MíngQuán"
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[14.5px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
              >
                <span className="flex items-center gap-3">
                  <MessageSquare size={18} className="text-[var(--qz-text-secondary)]" />
                  <span>Gửi phản hồi</span>
                </span>
                <ChevronRight size={16} className="text-[var(--qz-text-secondary)]" />
              </a>
            </div>
          </div>
        </nav>
      </aside>
    </div>
  )
}
