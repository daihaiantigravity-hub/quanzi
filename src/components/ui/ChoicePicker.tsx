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
    >
      <div role="radiogroup" aria-label={title} className="space-y-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className="flex min-h-12 w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-3 text-left text-[14.5px] hover:bg-[var(--qz-surface-muted)]"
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
