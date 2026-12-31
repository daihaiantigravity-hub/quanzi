import { Button } from './Button'

export interface SegmentOption<T extends string> {
  value: T
  label: string
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  label,
  className = '',
}: {
  value: T
  options: readonly SegmentOption<T>[]
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex items-center gap-0.5 rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface)] p-0.5 ${className}`}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Button
            key={option.value}
            size="sm"
            variant={selected ? 'primary' : 'ghost'}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className="!min-h-9 !rounded-full !border-0 !px-3 !text-[12px]"
          >
            {option.label}
          </Button>
        )
      })}
    </div>
  )
}
