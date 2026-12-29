import { ChevronRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PageShell } from '../../../components/layout/PageShell'
import { Modal } from '../../../components/ui/Modal'
import {
  usePreferencesStore,
  type AccentPreset,
  type BgPreset,
  type ThemeMode,
} from '../../../core/preferences/preferencesStore'
import type { LocaleCode, StrokeVisualType, WritingMode } from '../../../types/domain.types'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="px-2 pb-1.5 pt-4 text-[12px] font-semibold uppercase tracking-wider text-[var(--qz-text-secondary)]">
      {children}
    </h2>
  )
}

function RowButton({
  label,
  value,
  onClick,
}: {
  label: string
  value: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center justify-between gap-3 border-b border-[var(--qz-border)] px-3 py-3.5 text-left last:border-b-0 hover:bg-[var(--qz-surface-muted)]"
    >
      <span className="text-[14.5px] font-medium text-[var(--qz-text)]">{label}</span>
      <span className="flex items-center gap-1 text-[13.5px] text-[var(--qz-text-secondary)]">
        <span>{value}</span>
        <ChevronRight size={16} />
      </span>
    </button>
  )
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <label className="flex w-full cursor-pointer items-center justify-between gap-3 border-b border-[var(--qz-border)] px-3 py-3 last:border-b-0">
      <div className="min-w-0">
        <div className="text-[14.5px] font-medium text-[var(--qz-text)]">{label}</div>
        {description && (
          <div className="mt-0.5 text-[12px] text-[var(--qz-text-secondary)]">{description}</div>
        )}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 accent-[var(--qz-primary)]"
      />
    </label>
  )
}

type PickerKind =
  | 'themeMode'
  | 'bgPreset'
  | 'accentPreset'
  | 'writingMode'
  | 'strokeType'
  | 'gridStyle'
  | 'locale'
  | 'scriptSystem'
  | 'sources'
  | 'licenses'
  | null

const THEME_LABELS: Record<ThemeMode, string> = {
  system: 'Theo hệ thống',
  light: 'Sáng',
  dark: 'Tối',
  duotone: 'Hai màu',
}

const BG_LABELS: Record<BgPreset, string> = {
  rice: 'Giấy ngà',
  white: 'Trắng',
  cream: 'Kem nhạt',
  bamboo: 'Trúc nhạt',
}

const ACCENT_LABELS: Record<AccentPreset, string> = {
  ink: 'Mực đen',
  indigo: 'Chàm',
  bamboo: 'Xanh trúc',
  vermilion: 'Đỏ son',
}

const WRITING_MODE_LABELS: Record<WritingMode, string> = {
  guidedNeat: 'Tô theo nét chuẩn',
  guidedInk: 'Giữ nét tay',
  selfCheck: 'Tự viết & tự chấm',
}

const STROKE_TYPE_LABELS: Record<StrokeVisualType, string> = {
  calligraphy: 'Bút lông',
  classic: 'Nét đều',
  invisible: 'Vô hình',
}

const LOCALE_LABELS: Record<LocaleCode, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  zh: '中文',
}

export function SettingsPage() {
  const { i18n } = useTranslation()
  const store = useWritingDemoStore()
  const prefs = usePreferencesStore()
  const [picker, setPicker] = useState<PickerKind>(null)

  const handleLocale = (code: LocaleCode) => {
    store.setLocale(code)
    void i18n.changeLanguage(code)
    setPicker(null)
  }

  return (
    <PageShell title="Cài đặt" backTo="/home">
      <div className="space-y-1 pb-8">
        <SectionTitle>Giao diện</SectionTitle>
        <div className="overflow-hidden rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)]">
          <RowButton label="Giao diện" value={THEME_LABELS[prefs.themeMode]} onClick={() => setPicker('themeMode')} />
          <RowButton label="Màu nền" value={BG_LABELS[prefs.bgPreset]} onClick={() => setPicker('bgPreset')} />
          <RowButton label="Màu nhấn" value={ACCENT_LABELS[prefs.accentPreset]} onClick={() => setPicker('accentPreset')} />
          <ToggleRow
            label="Đảo màu"
            description="Hoán đổi nền và mực khi luyện ban đêm"
            checked={prefs.invertColors}
            onChange={(v) => void prefs.update('invertColors', v)}
          />
        </div>

        <SectionTitle>Luyện tập</SectionTitle>
        <div className="overflow-hidden rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)]">
          <RowButton label="Chế độ viết" value={WRITING_MODE_LABELS[store.writingMode]} onClick={() => setPicker('writingMode')} />
          <div className="space-y-1.5 border-b border-[var(--qz-border)] px-3 py-3">
            <div className="flex items-center justify-between text-[14.5px]">
              <span className="font-medium">Độ dễ nhận nét</span>
              <span className="qz-tabular text-[13.5px] text-[var(--qz-text-secondary)]">
                {store.tolerancePercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={store.tolerancePercent}
              onChange={(e) => store.setTolerancePercent(Number(e.target.value))}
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
              onChange={(e) => void prefs.update('groupSize', Number(e.target.value))}
              className="w-full accent-[var(--qz-primary)]"
            />
          </div>
          <ToggleRow
            label="Tự phát âm"
            description="Đọc chữ Hán khi xem trước hoặc sau khi viết xong"
            checked={prefs.autoPronounce}
            onChange={(v) => void prefs.update('autoPronounce', v)}
          />
          <ToggleRow
            label="Tự chuyển chữ"
            checked={store.autoAdvance}
            onChange={(v) => store.setAutoAdvance(v)}
          />
          <ToggleRow
            label="Chỉ nhận bút (S Pen)"
            description="Chặn thao tác tay trên bảng viết"
            checked={store.penOnly}
            onChange={(v) => store.setPenOnly(v)}
          />
          <ToggleRow label="Hiện Pinyin" checked={store.showPinyin} onChange={(v) => store.setShowPinyin(v)} />
          <ToggleRow label="Hiện nghĩa" checked={store.showMeaning} onChange={(v) => store.setShowMeaning(v)} />
          <ToggleRow label="Hiện âm Hán Việt" checked={store.showHanViet} onChange={(v) => store.setShowHanViet(v)} />
          <ToggleRow label="Hiện bộ thủ / thành phần" checked={store.showComponents} onChange={(v) => store.setShowComponents(v)} />
        </div>

        <SectionTitle>Kiểu nét</SectionTitle>
        <div className="overflow-hidden rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)]">
          <RowButton label="Kiểu mực" value={STROKE_TYPE_LABELS[store.strokeType]} onClick={() => setPicker('strokeType')} />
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
              onChange={(e) => void prefs.update('strokeWidth', Number(e.target.value))}
              className="w-full accent-[var(--qz-primary)]"
            />
          </div>
          <ToggleRow
            label="Hiện lưới"
            checked={prefs.showGrid}
            onChange={(v) => void prefs.update('showGrid', v)}
          />
          <RowButton
            label="Kiểu lưới"
            value={store.gridStyle === 'rice' ? 'Lưới Mễ (8 phần)' : 'Lưới Điền (4 phần)'}
            onClick={() => setPicker('gridStyle')}
          />
          <ToggleRow
            label="Rung phản hồi"
            checked={prefs.hapticsEnabled}
            onChange={(v) => void prefs.update('hapticsEnabled', v)}
          />
        </div>

        <SectionTitle>Chung</SectionTitle>
        <div className="overflow-hidden rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)]">
          <RowButton label="Ngôn ngữ" value={LOCALE_LABELS[store.locale]} onClick={() => setPicker('locale')} />
          <RowButton
            label="Hệ chữ mặc định"
            value={store.scriptSystem === 'traditional' ? 'Phồn thể (國學)' : 'Giản thể (国学)'}
            onClick={() => setPicker('scriptSystem')}
          />
          <div className="flex items-center justify-between px-3 py-3.5 text-[14.5px]">
            <span className="font-medium">Dữ liệu ngoại tuyến</span>
            <span className="text-[13.5px] text-[var(--qz-success)]">Đã sẵn sàng</span>
          </div>
        </div>

        <SectionTitle>Thông tin</SectionTitle>
        <div className="overflow-hidden rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--qz-border)] px-3 py-3.5 text-[14.5px]">
            <span className="font-medium">Phiên bản</span>
            <span className="qz-tabular text-[13.5px] text-[var(--qz-text-secondary)]">0.3.0</span>
          </div>
          <RowButton label="Nguồn dữ liệu" value="Chi tiết" onClick={() => setPicker('sources')} />
          <RowButton label="Giấy phép" value="Chi tiết" onClick={() => setPicker('licenses')} />
        </div>
      </div>

      {/* Single-choice Pickers (D20) */}
      <Modal
        open={picker === 'themeMode'}
        onClose={() => setPicker(null)}
        title="Giao diện"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-1">
          {(['system', 'light', 'dark', 'duotone'] as ThemeMode[]).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                void prefs.update('themeMode', val)
                setPicker(null)
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-3 text-left text-[14.5px] hover:bg-[var(--qz-surface-muted)]"
            >
              <span>{THEME_LABELS[val]}</span>
              {prefs.themeMode === val && <span className="font-bold">✓</span>}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={picker === 'bgPreset'}
        onClose={() => setPicker(null)}
        title="Màu nền"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-1">
          {(['rice', 'white', 'cream', 'bamboo'] as BgPreset[]).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                void prefs.update('bgPreset', val)
                void prefs.update('themeMode', 'duotone')
                setPicker(null)
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-3 text-left text-[14.5px] hover:bg-[var(--qz-surface-muted)]"
            >
              <span>{BG_LABELS[val]}</span>
              {prefs.bgPreset === val && <span className="font-bold">✓</span>}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={picker === 'accentPreset'}
        onClose={() => setPicker(null)}
        title="Màu nhấn"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-1">
          {(['ink', 'indigo', 'bamboo', 'vermilion'] as AccentPreset[]).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                void prefs.update('accentPreset', val)
                setPicker(null)
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-3 text-left text-[14.5px] hover:bg-[var(--qz-surface-muted)]"
            >
              <span>{ACCENT_LABELS[val]}</span>
              {prefs.accentPreset === val && <span className="font-bold">✓</span>}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={picker === 'writingMode'}
        onClose={() => setPicker(null)}
        title="Chế độ viết"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-1">
          {(['guidedNeat', 'guidedInk', 'selfCheck'] as WritingMode[]).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                store.setWritingMode(val)
                setPicker(null)
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-3 text-left text-[14.5px] hover:bg-[var(--qz-surface-muted)]"
            >
              <span>{WRITING_MODE_LABELS[val]}</span>
              {store.writingMode === val && <span className="font-bold">✓</span>}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={picker === 'strokeType'}
        onClose={() => setPicker(null)}
        title="Kiểu mực"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-1">
          {(['calligraphy', 'classic', 'invisible'] as StrokeVisualType[]).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                store.setStrokeType(val)
                setPicker(null)
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-3 text-left text-[14.5px] hover:bg-[var(--qz-surface-muted)]"
            >
              <span>{STROKE_TYPE_LABELS[val]}</span>
              {store.strokeType === val && <span className="font-bold">✓</span>}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={picker === 'gridStyle'}
        onClose={() => setPicker(null)}
        title="Kiểu lưới"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-1">
          {[
            { val: 'rice' as const, label: 'Lưới Mễ (8 phần)' },
            { val: 'cross' as const, label: 'Lưới Điền (4 phần)' },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => {
                store.setGridStyle(opt.val)
                setPicker(null)
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-3 text-left text-[14.5px] hover:bg-[var(--qz-surface-muted)]"
            >
              <span>{opt.label}</span>
              {store.gridStyle === opt.val && <span className="font-bold">✓</span>}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={picker === 'locale'}
        onClose={() => setPicker(null)}
        title="Ngôn ngữ"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-1">
          {(['vi', 'en', 'zh'] as LocaleCode[]).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => handleLocale(val)}
              className="flex w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-3 text-left text-[14.5px] hover:bg-[var(--qz-surface-muted)]"
            >
              <span>{LOCALE_LABELS[val]}</span>
              {store.locale === val && <span className="font-bold">✓</span>}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={picker === 'scriptSystem'}
        onClose={() => setPicker(null)}
        title="Hệ chữ mặc định"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-1">
          {[
            { val: 'simplified' as const, label: 'Giản thể (国学)' },
            { val: 'traditional' as const, label: 'Phồn thể (國學)' },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => {
                store.setScriptSystem(opt.val)
                setPicker(null)
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-[12px] px-3 py-3 text-left text-[14.5px] hover:bg-[var(--qz-surface-muted)]"
            >
              <span>{opt.label}</span>
              {store.scriptSystem === opt.val && <span className="font-bold">✓</span>}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={picker === 'sources'}
        onClose={() => setPicker(null)}
        title="Nguồn dữ liệu"
        showCloseButton
        maxWidthClass="max-w-[380px]"
      >
        <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[var(--qz-text-secondary)]">
          <p>
            <strong className="text-[var(--qz-text)]">Dữ liệu nét chữ:</strong> 4.198 chữ Hán từ dự án Make Me a Hanzi (qua thư viện hanzi-writer-data).
          </p>
          <p>
            <strong className="text-[var(--qz-text)]">Từ vựng HSK:</strong> 11.470 mục HSK 3.0 & HSK 2.0 từ bộ dữ liệu mở complete-hsk-vocabulary (kèm nghĩa tiếng Anh từ CC-CEDICT).
          </p>
        </div>
      </Modal>

      <Modal
        open={picker === 'licenses'}
        onClose={() => setPicker(null)}
        title="Giấy phép"
        showCloseButton
        maxWidthClass="max-w-[380px]"
      >
        <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[var(--qz-text-secondary)]">
          <p>Ứng dụng Quánzì sử dụng các thư viện và bộ dữ liệu mã nguồn mở theo giấy phép MIT, Apache 2.0, Arphic Public License (dữ liệu nét chữ) và CC BY-SA 4.0 (nghĩa CC-CEDICT).</p>
        </div>
      </Modal>
    </PageShell>
  )
}
