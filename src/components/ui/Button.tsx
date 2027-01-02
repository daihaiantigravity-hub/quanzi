import type { ButtonHTMLAttributes, Ref } from 'react'
import { Button as KonstaButton } from 'konsta/react'
import { cn } from '../../utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>
  variant?: ButtonVariant
  size?: 'sm' | 'md' | 'lg'
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <KonstaButton
      type={type}
      clear
      inline
      colors={{
        // Remove the default pressed tint so touch buttons return to their resting style cleanly.
        clearBgIos: 'bg-transparent',
        clearBgMaterial: 'bg-transparent',
      }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[12px] border font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 select-none',
        size === 'sm' && 'min-h-[38px] px-3 text-sm',
        size === 'md' && 'min-h-[44px] px-4 text-sm',
        size === 'lg' && 'min-h-[48px] px-5 text-base',
        variant === 'primary' &&
          'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)] border-[var(--qz-primary)] active:opacity-90',
        variant === 'secondary' &&
          'bg-[var(--qz-surface)] text-[var(--qz-text)] border-[var(--qz-border)] active:bg-[var(--qz-surface-muted)]',
        variant === 'ghost' &&
          'bg-transparent text-[var(--qz-text)] border-transparent active:bg-[var(--qz-surface-muted)]',
        variant === 'danger' &&
          'bg-[var(--qz-error)] text-white border-[var(--qz-error)] active:opacity-90',
        className,
      )}
      {...props}
    />
  )
}
