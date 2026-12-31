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

const THEME_LABELS: Record<ThemeMode, string> = {
  system: "Theo hệ thống",
  light: "Sáng",
  dark: "Tối",
  duotone: "Hai màu",
};

const BG_LABELS: Record<BgPreset, string> = {
  rice: "Giấy ngà",
  white: "Trắng",
  cream: "Kem nhạt",
  bamboo: "Trúc nhạt",
};

const ACCENT_LABELS: Record<AccentPreset, string> = {
  ink: "Mực đen",
  indigo: "Chàm",
  bamboo: "Xanh trúc",
  vermilion: "Đỏ son",
};

const WRITING_MODE_LABELS: Record<WritingMode, string> = {
  guidedNeat: "Tô theo nét chuẩn",
  guidedInk: "Giữ nét tay",
  selfCheck: "Tự viết & tự chấm",
};

const STROKE_TYPE_LABELS: Record<StrokeVisualType, string> = {
  calligraphy: "Bút lông",
  classic: "Nét đều",
  invisible: "Vô hình",
};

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
  const { i18n } = useTranslation();
  const store = useWritingDemoStore();
  const prefs = usePreferencesStore();
  const [picker, setPicker] = useState<PickerKind>(null);

  const handleLocale = (code: LocaleCode) => {
    store.setLocale(code);
    void i18n.changeLanguage(code);
    setPicker(null);
  };

  return (
    <PageShell title="Cài đặt" backTo="/home">
      <div className="space-y-1 pb-8">
        <SectionTitle>Giao diện</SectionTitle>
        <ListSection>
          <RowButton
            label="Giao diện"
            value={THEME_LABELS[prefs.themeMode]}
            onClick={() => setPicker("themeMode")}
          />
          <RowButton
            label="Màu nền"
            value={BG_LABELS[prefs.bgPreset]}
            onClick={() => setPicker("bgPreset")}
          />
          <RowButton
            label="Màu nhấn"
            value={ACCENT_LABELS[prefs.accentPreset]}
            onClick={() => setPicker("accentPreset")}
          />
          <ToggleRow
            label="Đảo màu"
            description="Hoán đổi nền và mực khi luyện ban đêm"
            checked={prefs.invertColors}
            onChange={(v) => void prefs.update("invertColors", v)}
          />
        </ListSection>

        <SectionTitle>Luyện tập</SectionTitle>
        <ListSection>
          <RowButton
            label="Chế độ viết"
            value={WRITING_MODE_LABELS[prefs.writingMode]}
            onClick={() => setPicker("writingMode")}
          />
          <div className="space-y-1.5 border-b border-[var(--qz-border)] px-3 py-3">
            <div className="flex items-center justify-between text-[14.5px]">
              <span className="font-medium">Độ dễ nhận nét</span>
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
              <span className="font-medium">Số thẻ mỗi nhóm</span>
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
            label="Tự phát âm"
            description="Đọc chữ Hán khi xem trước hoặc sau khi viết xong"
            checked={prefs.autoPronounce}
            onChange={(v) => void prefs.update("autoPronounce", v)}
          />
          <ToggleRow
            label="Tự chuyển chữ"
            checked={prefs.autoAdvance}
            onChange={(v) => void prefs.update("autoAdvance", v)}
          />
          <ToggleRow
            label="Chỉ nhận bút (S Pen)"
            description="Chặn thao tác tay trên bảng viết"
            checked={prefs.penOnly}
            onChange={(v) => void prefs.update("penOnly", v)}
          />
          <ToggleRow
            label="Hiện Pinyin"
            checked={prefs.showPinyin}
            onChange={(v) => void prefs.update("showPinyin", v)}
          />
          <ToggleRow
            label="Hiện nghĩa"
            checked={prefs.showMeaning}
            onChange={(v) => void prefs.update("showMeaning", v)}
          />
          <ToggleRow
            label="Hiện âm Hán Việt"
            checked={prefs.showHanViet}
            onChange={(v) => void prefs.update("showHanViet", v)}
          />
          <ToggleRow
            label="Hiện bộ thủ / thành phần"
            checked={prefs.showComponents}
            onChange={(v) => void prefs.update("showComponents", v)}
          />
        </ListSection>

        <SectionTitle>Kiểu nét</SectionTitle>
        <ListSection>
          <RowButton
            label="Kiểu mực"
            value={STROKE_TYPE_LABELS[prefs.strokeType]}
            onClick={() => setPicker("strokeType")}
          />
          <div className="space-y-1.5 border-b border-[var(--qz-border)] px-3 py-3">
            <div className="flex items-center justify-between text-[14.5px]">
              <span className="font-medium">Độ dày nét</span>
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
            label="Hiện lưới"
            checked={prefs.showGrid}
            onChange={(v) => void prefs.update("showGrid", v)}
          />
          <RowButton
            label="Kiểu lưới"
            value={
              prefs.gridStyle === "rice"
                ? "Lưới Mễ (8 phần)"
                : "Lưới Điền (4 phần)"
            }
            onClick={() => setPicker("gridStyle")}
          />
          <ToggleRow
            label="Rung phản hồi"
            checked={prefs.hapticsEnabled}
            onChange={(v) => void prefs.update("hapticsEnabled", v)}
          />
        </ListSection>

        <SectionTitle>Chung</SectionTitle>
        <ListSection>
          <RowButton
            label="Ngôn ngữ"
            value={LOCALE_LABELS[store.locale]}
            onClick={() => setPicker("locale")}
          />
          <RowButton
            label="Hệ chữ mặc định"
            value={
              store.scriptSystem === "traditional" ? "Phồn thể" : "Giản thể"
            }
            onClick={() => setPicker("scriptSystem")}
          />
          <div className="flex items-center justify-between px-3 py-3.5 text-[14.5px]">
            <span className="font-medium">Dữ liệu ngoại tuyến</span>
            <span className="text-[13.5px] text-[var(--qz-success)]">
              Đã sẵn sàng
            </span>
          </div>
        </ListSection>

        <SectionTitle>Thông tin</SectionTitle>
        <ListSection>
          <div className="flex items-center justify-between border-b border-[var(--qz-border)] px-3 py-3.5 text-[14.5px]">
            <span className="font-medium">Phiên bản</span>
            <span className="qz-tabular text-[13.5px] text-[var(--qz-text-secondary)]">
              0.3.0
            </span>
          </div>
          <RowButton
            label="Nguồn dữ liệu"
            value="Chi tiết"
            onClick={() => setPicker("sources")}
          />
          <RowButton
            label="Giấy phép"
            value="Chi tiết"
            onClick={() => setPicker("licenses")}
          />
        </ListSection>
      </div>

      <ChoicePicker
        open={picker === "themeMode"}
        onClose={() => setPicker(null)}
        title="Giao diện"
        value={prefs.themeMode}
        options={optionsFromLabels(THEME_LABELS)}
        onChange={(value) => {
          void prefs.update("themeMode", value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "bgPreset"}
        onClose={() => setPicker(null)}
        title="Màu nền"
        value={prefs.bgPreset}
        options={optionsFromLabels(BG_LABELS)}
        onChange={(value) => {
          void prefs.update("bgPreset", value);
          void prefs.update("themeMode", "duotone");
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "accentPreset"}
        onClose={() => setPicker(null)}
        title="Màu nhấn"
        value={prefs.accentPreset}
        options={optionsFromLabels(ACCENT_LABELS)}
        onChange={(value) => {
          void prefs.update("accentPreset", value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "writingMode"}
        onClose={() => setPicker(null)}
        title="Chế độ viết"
        value={prefs.writingMode}
        options={optionsFromLabels(WRITING_MODE_LABELS)}
        onChange={(value) => {
          void prefs.update("writingMode", value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "strokeType"}
        onClose={() => setPicker(null)}
        title="Kiểu mực"
        value={prefs.strokeType}
        options={optionsFromLabels(STROKE_TYPE_LABELS)}
        onChange={(value) => {
          void prefs.update("strokeType", value);
          setPicker(null);
        }}
      />

      <ChoicePicker
        open={picker === "gridStyle"}
        onClose={() => setPicker(null)}
        title="Kiểu lưới"
        value={prefs.gridStyle}
        options={
          [
            { value: "rice", label: "Lưới Mễ (8 phần)" },
            { value: "cross", label: "Lưới Điền (4 phần)" },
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
        title="Ngôn ngữ"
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
        title="Hệ chữ mặc định"
        value={store.scriptSystem}
        options={
          [
            { value: "simplified", label: "Giản thể" },
            { value: "traditional", label: "Phồn thể" },
          ] as const
        }
        onChange={(value) => {
          store.setScriptSystem(value);
          setPicker(null);
        }}
      />

      <Modal
        open={picker === "sources"}
        onClose={() => setPicker(null)}
        title="Nguồn dữ liệu"
        showCloseButton
        maxWidthClass="max-w-[380px]"
      >
        <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[var(--qz-text-secondary)]">
          <p>
            <strong className="text-[var(--qz-text)]">Dữ liệu nét chữ:</strong>{" "}
            4.198 chữ Hán từ dự án Make Me a Hanzi (qua thư viện
            hanzi-writer-data).
          </p>
          <p>
            <strong className="text-[var(--qz-text)]">Từ vựng HSK:</strong>{" "}
            11.470 mục HSK 3.0 & HSK 2.0 từ bộ dữ liệu mở
            complete-hsk-vocabulary (kèm nghĩa tiếng Anh từ CC-CEDICT).
          </p>
        </div>
      </Modal>

      <Modal
        open={picker === "licenses"}
        onClose={() => setPicker(null)}
        title="Giấy phép"
        showCloseButton
        maxWidthClass="max-w-[380px]"
      >
        <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[var(--qz-text-secondary)]">
          <p>
            Ứng dụng MíngQuán sử dụng các thư viện và bộ dữ liệu mã nguồn mở
            theo giấy phép MIT, Apache 2.0, Arphic Public License (dữ liệu nét
            chữ) và CC BY-SA 4.0 (nghĩa CC-CEDICT).
          </p>
        </div>
      </Modal>
    </PageShell>
  );
}
