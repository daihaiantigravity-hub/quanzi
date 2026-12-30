import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import { registerOverlay } from './overlayStack'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  showCloseButton?: boolean
  maxWidthClass?: string
  children: ReactNode
  className?: string
  headerRight?: ReactNode
}

export function Modal({
  open,
  onClose,
  title,
  showCloseButton = false,
  maxWidthClass = 'max-w-[380px]',
  children,
  className,
  headerRight,
}: ModalProps) {
  const titleId = useId()
  const onCloseRef = useRef(onClose)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    previousFocusRef.current = document.activeElement as HTMLElement | null
    const token = Symbol('modal')
    const unregister = registerOverlay(token, () => onCloseRef.current())

    // Focus container gently without stealing focus from an explicit input inside
    requestAnimationFrame(() => {
      if (
        dialogRef.current &&
        !dialogRef.current.contains(document.activeElement)
      ) {
        dialogRef.current.focus()
      }
    })

    return () => {
      unregister()
      previousFocusRef.current?.focus?.()
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--qz-overlay)] p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={cn(
          'max-h-[88dvh] w-full overflow-y-auto rounded-[28px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-5 text-[var(--qz-text)] shadow-xl outline-none',
          maxWidthClass,
          className,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || headerRight || showCloseButton) && (
          <div className="mb-3 flex items-center justify-between gap-2">
            {title && (
              <h2
                id={titleId}
                className="truncate text-[18px] font-semibold tracking-tight"
              >
                {title}
              </h2>
            )}
            <div className="flex shrink-0 items-center gap-1">
              {headerRight}
              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Đóng"
                  onClick={onClose}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--qz-text-secondary)] hover:bg-[var(--qz-surface-muted)] hover:text-[var(--qz-text)]"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
