import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "../../utils/cn";
import { registerOverlay } from "./overlayStack";
import motion from "./OverlayMotion.module.scss";

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  className,
}: BottomSheetProps) {
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const token = Symbol("bottom-sheet");
    const unregister = registerOverlay(token, () => onCloseRef.current());
    return () => {
      unregister();
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className={cn("fixed inset-0 z-50 flex items-end justify-center bg-[var(--qz-overlay)] sm:items-center sm:p-4", motion.backdrop)}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cn(
          "max-h-[88dvh] w-full max-w-[440px] overflow-y-auto rounded-t-[28px] border border-[var(--qz-border)] bg-[var(--qz-surface)] px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 text-[var(--qz-text)] shadow-xl sm:rounded-[28px] sm:pb-6",
          className,
          motion.sheet,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--qz-border-strong)] sm:hidden"
          aria-hidden="true"
        />
        {title && (
          <h2
            id={titleId}
            className="mb-2 px-2 text-[15px] font-semibold text-[var(--qz-text-secondary)]"
          >
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}
