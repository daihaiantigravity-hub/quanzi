import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import { registerOverlay } from './overlayStack'

export interface PopoverProps {
  open: boolean
  onClose: () => void
  align?: 'left' | 'right'
  className?: string
  children: ReactNode
}

export function Popover({ open, onClose, align = 'right', className, children }: PopoverProps) {
  const onCloseRef = useRef(onClose)
  const panelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const token = Symbol('popover')
    const unregister = registerOverlay(token, () => onCloseRef.current())

    const onMouseDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onCloseRef.current()
      }
    }
    const timer = window.setTimeout(() => {
      document.addEventListener('mousedown', onMouseDown)
    }, 0)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('mousedown', onMouseDown)
      unregister()
    }
  }, [open])

  if (!open) return null

  return (
    <div
      ref={panelRef}
      role="menu"
      className={cn(
        'absolute z-50 mt-1.5 min-w-[200px] rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-1.5 text-[var(--qz-text)] shadow-lg',
        align === 'right' ? 'right-0' : 'left-0',
        className,
      )}
    >
      {children}
    </div>
  )
}
