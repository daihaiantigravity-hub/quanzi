import { ChevronRight } from "lucide-react";
import { Toggle } from "konsta/react";
import type { ReactNode } from "react";

export function ListSection({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`k-ios overflow-hidden rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)] ${className}`}>
      {children}
    </div>
  );
}

export function ActionRow({
  label,
  value,
  onClick,
}: {
  label: string;
  value: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 border-b border-[var(--qz-border)] px-3 py-3.5 text-left last:border-b-0 hover:bg-[var(--qz-surface-muted)]"
    >
      <span className="text-[14.5px] font-medium text-[var(--qz-text)]">
        {label}
      </span>
      <span className="flex items-center gap-1 text-[13.5px] text-[var(--qz-text-secondary)]">
        <span>{value}</span>
        <ChevronRight size={16} />
      </span>
    </button>
  );
}

export function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex min-h-12 w-full items-center justify-between gap-3 border-b border-[var(--qz-border)] px-3 py-3 last:border-b-0">
      <div className="min-w-0">
        <div className="text-[14.5px] font-medium text-[var(--qz-text)]">
          {label}
        </div>
        {description && (
          <div className="mt-0.5 text-[12px] text-[var(--qz-text-secondary)]">
            {description}
          </div>
        )}
      </div>
      <Toggle
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        colors={{ checkedBgIos: "bg-[var(--qz-primary)]" }}
        className="shrink-0"
      />
    </div>
  );
}
