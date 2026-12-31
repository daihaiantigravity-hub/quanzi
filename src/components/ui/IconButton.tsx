import type { ButtonHTMLAttributes, Ref } from 'react'
import { cn } from '../../utils/cn'
import { Button } from './Button'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>
  'aria-label': string
}

export function IconButton({ className, ...props }: IconButtonProps) {
  return (
    <Button
      variant="ghost"
      className={cn(
        '!h-11 !min-h-11 !w-11 !shrink-0 !rounded-full !px-0 !py-0',
        className,
      )}
      {...props}
    />
  )
}
