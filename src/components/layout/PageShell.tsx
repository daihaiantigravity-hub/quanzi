import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { IconButton } from '../ui/IconButton'
import styles from './PageShell.module.scss'

export interface PageShellProps {
  title: string
  backTo?: string
  onBack?: () => void
  rightSlot?: ReactNode
  children: ReactNode
  contentClassName?: string
}

export function PageShell({ title, backTo, onBack, rightSlot, children, contentClassName }: PageShellProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const handleBack = () => {
    if (onBack) {
      onBack()
    } else if (backTo) {
      navigate(backTo)
    } else {
      navigate(-1)
    }
  }

  return (
    <div className={styles.shell}>
      <header
        className={`sticky top-0 z-20 flex h-[var(--qz-header-h)] items-center justify-between border-b border-[var(--qz-border)] bg-[var(--qz-bg)] px-3 sm:px-6 ${styles.header}`}
      >
        <div className="flex items-center gap-2">
          <IconButton
            type="button"
            onClick={handleBack}
            aria-label={t('nav.back')}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-[var(--qz-surface-muted)]"
          >
            <ArrowLeft size={22} strokeWidth={2} />
          </IconButton>
          <h1 className="text-[18px] font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="flex items-center gap-1">{rightSlot}</div>
      </header>

      <main
        className={`mx-auto w-full max-w-[var(--qz-home-col)] ${styles.content} ${contentClassName ?? ''}`}
      >
        {children}
      </main>
    </div>
  )
}
