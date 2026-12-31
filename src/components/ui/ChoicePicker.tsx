import { Modal } from "./Modal";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
}

export interface ChoicePickerProps<T extends string> {
  open: boolean;
  title: string;
  value: T;
  options: readonly ChoiceOption<T>[];
  onChange: (value: T) => void;
  onClose: () => void;
}

export function ChoicePicker<T extends string>({
  open,
  title,
  value,
  options,
  onChange,
  onClose,
}: ChoicePickerProps<T>) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      showCloseButton
      maxWidthClass="max-w-[340px]"
      className="!rounded-[24px] bg-[var(--qz-surface)]"
    >
      <div role="radiogroup" aria-label={title} className="space-y-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={`flex min-h-12 w-full cursor-pointer items-center justify-between rounded-[16px] border px-3 py-3 text-left text-[14.5px] transition-colors ${value === option.value ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]' : 'border-[var(--qz-border)] bg-[var(--qz-surface)] hover:bg-[var(--qz-surface-muted)]'}`}
          >
            <span>{option.label}</span>
            {value === option.value && (
              <span aria-hidden="true" className="font-bold">
                ✓
              </span>
            )}
          </button>
        ))}
      </div>
    </Modal>
  );
}
