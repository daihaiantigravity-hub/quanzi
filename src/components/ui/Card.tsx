import type { HTMLAttributes } from 'react'
import { Card as KonstaCard } from 'konsta/react'
import { cn } from '../../utils/cn'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <KonstaCard
      contentWrap={false}
      className={cn(
        '!m-0 rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-4',
        className,
      )}
      {...props}
    />
  )
}
