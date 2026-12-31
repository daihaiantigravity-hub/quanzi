import { LoaderCircle } from 'lucide-react'

export interface AppLoadingProps {
  label?: string
}

export function AppLoading({ label = 'Loading application' }: AppLoadingProps) {
  return (
    <div
      className="grid min-h-dvh place-items-center bg-[var(--qz-bg)]"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <LoaderCircle
        className="h-7 w-7 animate-spin text-[var(--qz-text-secondary)] motion-reduce:animate-none"
        strokeWidth={1.6}
        aria-hidden="true"
      />
    </div>
  )
}
