import { Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { getLocalizedMeaning } from "../../../../core/i18n/meaning";
import type { PracticeItem } from "../../../../types/domain.types";
import { cn } from "../../../../utils/cn";

export interface CharacterInfoProps {
  item: PracticeItem;
  activeGlyphIndex: number;
  hideAnswerInChrome: boolean;
  completedGlyphIndices: number[];
  showPinyin: boolean;
  showMeaning: boolean;
  showHanViet: boolean;
  showGlyphIndicators?: boolean;
  belowHanViet?: ReactNode;
  isCurrentCompleted?: boolean;
  customMeaning?: string;
  onEditMeaning?: () => void;
  onSpeak?: () => void;
  onSelectGlyph?: (index: number) => void;
}

/**
 * Displays prompt metadata and glyph position boxes.
 * PR1 A2 (V1/T05/T06): When hideAnswerInChrome is true (Memory before reveal/complete),
 * glyph boxes stay COMPLETELY EMPTY (no '-' dash resembling 一) with Vietnamese position-only aria-labels.
 */
export function CharacterInfo({
  item,
  activeGlyphIndex,
  hideAnswerInChrome,
  completedGlyphIndices,
  showPinyin,
  showMeaning,
  showHanViet,
  showGlyphIndicators = true,
  belowHanViet,
  isCurrentCompleted,
  customMeaning,
  onEditMeaning,
  onSpeak,
  onSelectGlyph,
}: CharacterInfoProps) {
  const { t, i18n } = useTranslation();
  const language = (i18n.resolvedLanguage ?? i18n.language).split("-")[0];
  const baseMeaning = getLocalizedMeaning(item, language);
  const meaningText = customMeaning || baseMeaning;

  return (
    <div className="flex min-h-[126px] flex-col items-center justify-center gap-1 text-center">
      {showPinyin ? (
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-[20px] font-semibold leading-tight tracking-wide text-[var(--qz-text)] sm:text-[22px]">
            {item.pinyin}
          </span>
          {onSpeak && !hideAnswerInChrome && (
            <button
              type="button"
              aria-label={t("writing.pronunciation")}
              onClick={onSpeak}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--qz-text-secondary)] hover:bg-[var(--qz-surface-muted)] hover:text-[var(--qz-text)]"
            >
              <Volume2 size={15} />
            </button>
          )}
        </div>
      ) : (
        <div className="h-[24px]" aria-hidden="true" />
      )}

      {showMeaning ? (
        onEditMeaning ? (
          <button
            type="button"
            onClick={onEditMeaning}
            title={t("writing.editMeaning")}
            className="line-clamp-2 max-w-[360px] cursor-pointer rounded-md px-1.5 py-0.5 text-[14px] leading-snug text-[var(--qz-text-secondary)] transition-colors hover:bg-[var(--qz-surface-muted)] hover:text-[var(--qz-text)] sm:text-[15px]"
          >
            {meaningText}
          </button>
        ) : (
          <div className="line-clamp-2 max-w-[360px] text-[14px] leading-snug text-[var(--qz-text-secondary)] sm:text-[15px]">
            {meaningText}
          </div>
        )
      ) : (
        <div className="h-[20px]" aria-hidden="true" />
      )}

      {showHanViet && item.hanViet.trim() ? (
        <div className="text-[12px] font-medium text-[var(--qz-text-secondary)]">
          {t("writing.hanVietLabel")}:{" "}
          <span className="text-[var(--qz-text)]">{item.hanViet}</span>
        </div>
      ) : null}

      {belowHanViet}

      {/* Glyph indicator boxes: strictly empty when hideAnswerInChrome is true */}
      {showGlyphIndicators ? (
        <div className="mt-1 flex items-center justify-center gap-2">
          {item.glyphs.map((glyph, idx) => {
          const isActive = idx === activeGlyphIndex;
          const isDone =
            completedGlyphIndices.includes(idx) ||
            (isActive && Boolean(isCurrentCompleted));
          const revealGlyph = isDone || !hideAnswerInChrome;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectGlyph?.(idx)}
              disabled={!onSelectGlyph || item.glyphs.length <= 1}
              aria-label={t("writing.glyphPositionAria", {
                index: idx + 1,
                total: item.glyphs.length,
              })}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                "qz-hanzi-serif flex h-11 w-11 items-center justify-center rounded-[10px] border text-[24px] leading-none transition-colors",
                item.glyphs.length > 1 && onSelectGlyph
                  ? "cursor-pointer"
                  : "cursor-default",
                isDone
                  ? "border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]"
                  : isActive
                    ? "border-2 border-[var(--qz-border-strong)] bg-[var(--qz-surface-elevated)] text-[var(--qz-text)]"
                    : "border-[var(--qz-border)] bg-[var(--qz-surface)] text-[var(--qz-text-secondary)]",
              )}
            >
              {revealGlyph ? (
                <span className={cn(!isDone && "opacity-75")}>{glyph}</span>
              ) : (
                <span className="sr-only">
                  {t("writing.glyphPositionAria", {
                    index: idx + 1,
                    total: item.glyphs.length,
                  })}
                </span>
              )}
            </button>
          );
          })}
        </div>
      ) : null}

      {showGlyphIndicators ? <div className="h-[14px]" aria-hidden="true" /> : null}
    </div>
  );
}
