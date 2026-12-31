import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { PageShell } from "../../../components/layout/PageShell";
import { Modal } from "../../../components/ui/Modal";
import { ChoicePicker } from "../../../components/ui/ChoicePicker";
import {
  ActionRow as RowButton,
  ListSection,
  ToggleRow,
} from "../../../components/ui/SettingsRows";
import {
  usePreferencesStore,
  type AccentPreset,
  type BgPreset,
  type ThemeMode,
} from "../../../core/preferences/preferencesStore";
import type {
  LocaleCode,
  StrokeVisualType,
  WritingMode,
} from "../../../types/domain.types";
import { useWritingDemoStore } from "../../writing/stores/writingDemo.store";

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="px-2 pb-1.5 pt-4 text-[12px] font-semibold uppercase tracking-wider text-[var(--qz-text-secondary)]">
      {children}
    </h2>
  );
}

type PickerKind =
  | "themeMode"
  | "bgPreset"
  | "accentPreset"
  | "writingMode"
  | "strokeType"
  | "gridStyle"
  | "locale"
  | "scriptSystem"
  | "sources"
  | "licenses"
  | null;

const LOCALE_LABELS: Record<LocaleCode, string> = {
  vi: "Tiếng Việt",
  en: "English",
  zh: "中文",
};

function optionsFromLabels<T extends string>(labels: Record<T, string>) {
  return Object.entries(labels).map(([value, label]) => ({
    value: value as T,
    label: label as string,
  }));
}

export function SettingsPage() {
  const { i18n, t } = useTranslation();
  const store = useWritingDemoStore();
  const prefs = usePreferencesStore();
  const [picker, setPicker] = useState<PickerKind>(null);
  const themeLabels: Record<ThemeMode, string> = {
    system: t("settings.themeModes.system"),
    light: t("settings.themeModes.light"),
    dark: t("settings.themeModes.dark"),
    duotone: t("settings.themeModes.duotone"),
  };
  const bgLabels: Record<BgPreset, string> = {
    rice: t("settings.backgrounds.rice"),
    white: t("settings.backgrounds.white"),
    cream: t("settings.backgrounds.cream"),
    bamboo: t("settings.backgrounds.bamboo"),
  };
  const accentLabels: Record<AccentPreset, string> = {
    ink: t("settings.accents.ink"),
    indigo: t("settings.accents.indigo"),
    bamboo: t("settings.accents.bamboo"),
    vermilion: t("settings.accents.vermilion"),
  };
  const writingModeLabels: Record<WritingMode, string> = {
    guidedNeat: t("writing.modes.guidedNeat"),
    guidedInk: t("writing.modes.guidedInk"),
    selfCheck: t("writing.modes.selfCheck"),
  };
  const strokeTypeLabels: Record<StrokeVisualType, string> = {
    calligraphy: t("writing.strokeTypes.calligraphy"),
    classic: t("writing.strokeTypes.classic"),
    invisible: t("writing.strokeTypes.invisible"),
  };

  const handleLocale = (code: LocaleCode) => {
    store.setLocale(code);
    void prefs.update("locale", code);
    void i18n.changeLanguage(code);
    setPicker(null);
  };

  return (
    <PageShell title={t("settings.title")} backTo="/home">
      <div className="space-y-1 pb-8">
        <SectionTitle>{t("settings.sections.appearance")}</SectionTitle>
        <ListSection className="!rounded-[16px] !bg-transparent">
          <RowButton
            label={t("settings.themeMode")}
            value={themeLabels[prefs.themeMode]}
            onClick={() => setPicker("themeMode")}
          />
          <RowButton
            label={t("settings.background")}
            value={bgLabels[prefs.bgPreset]}
            onClick={() => setPicker("bgPreset")}
          />
          <RowButton
            label={t("settings.accent")}
            value={accentLabels[prefs.accentPreset]}
            onClick={() => setPicker("accentPreset")}
          />
          <ToggleRow
            label={t("settings.invertColors")}
            description={t("settings.invertColorsDesc")}
            checked={prefs.invertColors}
            onChange={(v) => void prefs.update("invertColors", v)}
          />
        </ListSection>

        <SectionTitle>{t("settings.sections.practice")}</SectionTitle>
        <ListSection className="!rounded-[16px] !bg-transparent">
          <RowButton
            label={t("settings.writingMode")}
            value={writingModeLabels[prefs.writingMode]}
            onClick={() => setPicker("writingMode")}
          />
          <div className="space-y-1.5 border-b border-[var(--qz-border)] px-3 py-3">
            <div className="flex items-center justify-between text-[14.5px]">
              <span className="font-medium">{t("settings.strokeEase")}</span>
              <span className="qz-tabular text-[13.5px] text-[var(--qz-text-secondary)]">
                {prefs.tolerancePercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={prefs.tolerancePercent}
              onChange={(e) =>
                void prefs.update("tolerancePercent", Number(e.target.value))
              }
              className="w-full accent-[var(--qz-primary)]"
            />
          </div>
          <div className="space-y-1.5 border-b border-[var(--qz-border)] px-3 py-3">
            <div className="flex items-center justify-between text-[14.5px]">
              <span className="font-medium">{t("settings.groupSize")}</span>
              <span className="qz-tabular text-[13.5px] text-[var(--qz-text-secondary)]">
                {prefs.groupSize}
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={30}
              step={5}
              value={prefs.groupSize}
              onChange={(e) =>
                void prefs.update("groupSize", Number(e.target.value))
              }
              className="w-full accent-[var(--qz-primary)]"
            />
          </div>
          <ToggleRow
            label={t("settings.autoPronounce")}
            description={t("settings.autoPronounceDesc")}
            checked={prefs.autoPronounce}
            onChange={(v) => void prefs.update("autoPronounce", v)}
          />
          <ToggleRow
            label={t("settings.autoAdvance")}
            checked={prefs.autoAdvance}
            onChange={(v) => void prefs.update("autoAdvance", v)}
          />
          <ToggleRow
            label="Chỉ nhận bút (S Pen)"
            description={t("settings.penOnlyDesc")}
            checked={prefs.penOnly}
            onChange={(v) => void prefs.update("penOnly", v)}
          />
          <ToggleRow
            label="Hiện Pinyin"
            checked={prefs.showPinyin}
            onChange={(v) => void prefs.update("showPinyin", v)}
          />
          <ToggleRow
            label={t("settings.showMeaning")}
            checked={prefs.showMeaning}
            onChange={(v) => void prefs.update("showMeaning", v)}
          />
          <ToggleRow
            label="Hiện âm Hán Việt"
            checked={prefs.showHanViet}
            onChange={(v) => void prefs.update("showHanViet", v)}
          />
          <ToggleRow
            label={t("settings.showComponents")}
            checked={prefs.showComponents}
            onChange={(v) => void prefs.update("showComponents", v)}
          />
        </ListSection>

        <SectionTitle>{t("settings.sections.stroke")}</SectionTitle>
        <ListSection className="!rounded-[16px] !bg-transparent">
          <RowButton
            label={t("settings.strokeType")}
            value={strokeTypeLabels[prefs.strokeType]}
            onClick={() => setPicker("strokeType")}
          />
          <div className="space-y-1.5 border-b border-[var(--qz-border)] px-3 py-3">
            <div className="flex items-center justify-between text-[14.5px]">
              <span className="font-medium">{t("settings.strokeWidth")}</span>
              <span className="qz-tabular text-[13.5px] text-[var(--qz-text-secondary)]">
                {prefs.strokeWidth}
              </span>
            </div>
            <input
              type="range"
              min={6}
              max={20}
              step={1}
              value={prefs.strokeWidth}
              onChange={(e) =>
                void prefs.update("strokeWidth", Number(e.target.value))
              }
              className="w-full accent-[var(--qz-primary)]"
            />
          </div>
          <ToggleRow
            label={t("settings.showGrid")}
            checked={prefs.showGrid}
            onChange={(v) => void prefs.update("showGrid", v)}
          />
          <RowButton
            label={t("settings.gridStyle")}
            value={
              prefs.gridStyle === "rice"
                ? t("settings.gridRice")
                : prefs.gridStyle === "cross"
                  ? t("settings.gridCross")
                  : t("settings.gridCircle")
            }
            onClick={() => setPicker("gridStyle")}
          />
          <ToggleRow
            label={t("settings.haptics")}
            checked={prefs.hapticsEnabled}
            onChange={(v) => void prefs.update("hapticsEnabled", v)}
          />
        </ListSection>

        <SectionTitle>{t("settings.sections.general")}</SectionTitle>
        <ListSection className="!rounded-[16px] !bg-transparent">
          <RowButton
            label={t("settings.language")}
            value={LOCALE_LABELS[store.locale]}
            onClick={() => setPicker("locale")}
          />
          <RowButton
            label={t("settings.defaultScript")}
            value={
              store.scriptSystem === "traditional"
                ? t("onboarding.traditional")
                : t("onboarding.simplified")
            }
            onClick={() => setPicker("scriptSystem")}
          />
          <div className="flex items-center justify-between px-3 py-3.5 text-[14.5px]">
            <span className="font-medium">{t("settings.offlineData")}</span>
            <span className="text-[13.5px] text-[var(--qz-success)]">
              {t("settings.ready")}
            </span>
          </div>
        </ListSection>

        <SectionTitle>{t("settings.sections.about")}</SectionTitle>
        <ListSection className="!rounded-[16px] !bg-transparent">
          <div className="flex items-center justify-between border-b border-[var(--qz-border)] px-3 py-3.5 text-[14.5px]">
            <span className="font-medium">{t("settings.version")}</span>
            <span className="qz-tabular text-[13.5px] text-[var(--qz-text-secondary)]">
              0.3.0
            </span>
          </div>
          <RowButton
            label={t("settings.dataSources")}
            value={t("settings.details")}
            onClick={() => setPicker("sources")}
          />
          <RowButton
            label={t("settings.attributions")}
            value={t("settings.details")}
            onClick={() => setPicker("licenses")}
          />
        </ListSection>
      </div>

      <ChoicePicker
        open={picker === "themeMode"}
        onClose={() => setPicker(null)}
        title={t("settings.themeMode")}
        value={prefs.themeMode}
        options={optionsFromLabels(themeLabels)}
        onChange={(value) => {
          void prefs.update("themeMode", value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "bgPreset"}
        onClose={() => setPicker(null)}
        title={t("settings.background")}
        value={prefs.bgPreset}
        options={optionsFromLabels(bgLabels)}
        onChange={(value) => {
          void prefs.update("bgPreset", value);
          void prefs.update("themeMode", "duotone");
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "accentPreset"}
        onClose={() => setPicker(null)}
        title={t("settings.accent")}
        value={prefs.accentPreset}
        options={optionsFromLabels(accentLabels)}
        onChange={(value) => {
          void prefs.update("accentPreset", value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "writingMode"}
        onClose={() => setPicker(null)}
        title={t("settings.writingMode")}
        value={prefs.writingMode}
        options={optionsFromLabels(writingModeLabels)}
        onChange={(value) => {
          void prefs.update("writingMode", value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "strokeType"}
        onClose={() => setPicker(null)}
        title={t("settings.strokeType")}
        value={prefs.strokeType}
        options={optionsFromLabels(strokeTypeLabels)}
        onChange={(value) => {
          void prefs.update("strokeType", value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "gridStyle"}
        onClose={() => setPicker(null)}
        title={t("settings.gridStyle")}
        value={prefs.gridStyle}
        options={
          [
            { value: "rice", label: t("settings.gridRice") },
            { value: "cross", label: t("settings.gridCross") },
            { value: "circle", label: t("settings.gridCircle") },
          ] as const
        }
        onChange={(value) => {
          void prefs.update("gridStyle", value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "locale"}
        onClose={() => setPicker(null)}
        title={t("settings.language")}
        value={store.locale}
        options={optionsFromLabels(LOCALE_LABELS)}
        onChange={(value) => {
          handleLocale(value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "scriptSystem"}
        onClose={() => setPicker(null)}
        title={t("settings.defaultScript")}
        value={store.scriptSystem}
        options={
          [
            { value: "simplified", label: t("onboarding.simplified") },
            { value: "traditional", label: t("onboarding.traditional") },
          ] as const
        }
        onChange={(value) => {
          store.setScriptSystem(value);
          void prefs.update("scriptSystem", value);
          setPicker(null);
        }}
      />

      <Modal
        open={picker === "sources"}
        onClose={() => setPicker(null)}
        title={t("settings.dataSources")}
        showCloseButton
        maxWidthClass="max-w-[380px]"
      >
        <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[var(--qz-text-secondary)]">
          <p>
            <strong className="text-[var(--qz-text)]">{t("settings.sourcesStroke")}:</strong>{" "}
            {t("settings.sourcesStrokeDesc")}
          </p>
          <p>
            <strong className="text-[var(--qz-text)]">{t("settings.sourcesHsk")}:</strong>{" "}
            {t("settings.sourcesHskDesc")}
          </p>
        </div>
      </Modal>

      <Modal
        open={picker === "licenses"}
        onClose={() => setPicker(null)}
        title={t("settings.attributions")}
        showCloseButton
        maxWidthClass="max-w-[380px]"
      >
        <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[var(--qz-text-secondary)]">
          <p>
            {t("settings.licenseDesc")}
          </p>
        </div>
      </Modal>
    </PageShell>
  );
}
