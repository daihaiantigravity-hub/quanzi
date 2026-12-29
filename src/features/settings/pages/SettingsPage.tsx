import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageShell } from '../../../components/layout/PageShell'
import { Card } from '../../../components/ui/Card'
import { mapToleranceToLeniency } from '../../../core/stroke-engine/strokeEngine.types'
import type { LocaleCode, ThemeId } from '../../../types/domain.types'
import { cn } from '../../../utils/cn'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

const THEMES: Array<{ id: ThemeId; swatchBg: string; swatchInk: string }> = [
  { id: 'rice', swatchBg: '#F7F3E8', swatchInk: '#111111' },
  { id: 'white', swatchBg: '#FFFFFF', swatchInk: '#111111' },
  { id: 'dark', swatchBg: '#191919', swatchInk: '#EAE6DC' },
  { id: 'bamboo', swatchBg: '#EDF1E8', swatchInk: '#26382B' },
]

const LANGUAGES: Array<{ code: LocaleCode; label: string }> = [
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' },
]

export function SettingsPage() {
  const { t, i18n } = useTranslation()
  const store = useWritingDemoStore()

  const handleLanguage = (code: LocaleCode) => {
    store.setLocale(code)
    void i18n.changeLanguage(code)
  }

  return (
    <PageShell title={t('settings.title')} backTo="/home">
      <div className="space-y-4">
        <Card className="space-y-3">
          <h2 className="text-[15px] font-semibold">{t('settings.theme')}</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => store.setTheme(theme.id)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-[12px] border p-2.5 text-left text-[13.5px] font-medium transition-colors',
                  store.theme === theme.id
                    ? 'border-2 border-[var(--qz-primary)] bg-[var(--qz-surface-muted)]'
                    : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] hover:bg-[var(--qz-surface-muted)]',
                )}
              >
                <span
                  className="qz-hanzi-serif flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--qz-border)] text-[18px] font-bold"
                  style={{ backgroundColor: theme.swatchBg, color: theme.swatchInk }}
                >
                  永
                </span>
                <span>{t(`settings.themes.${theme.id}`)}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-[15px] font-semibold">{t('settings.language')}</h2>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleLanguage(lang.code)}
                className={cn(
                  'min-h-[42px] cursor-pointer rounded-[12px] border text-[13.5px] font-medium',
                  store.locale === lang.code
                    ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                    : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] hover:bg-[var(--qz-surface-muted)]',
                )}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <div className="border-t border-[var(--qz-border)] pt-3">
            <div className="mb-2 text-[14px] font-semibold">Hệ chữ mặc định (phiên mới)</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => store.setScriptSystem('simplified')}
                className={cn(
                  'min-h-[42px] cursor-pointer rounded-[12px] border text-[13.5px] font-medium',
                  store.scriptSystem === 'simplified'
                    ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                    : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)]',
                )}
              >
                Giản thể (国学)
              </button>
              <button
                type="button"
                onClick={() => store.setScriptSystem('traditional')}
                className={cn(
                  'min-h-[42px] cursor-pointer rounded-[12px] border text-[13.5px] font-medium',
                  store.scriptSystem === 'traditional'
                    ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                    : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)]',
                )}
              >
                Phồn thể (國學)
              </button>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <label className="flex cursor-pointer items-start justify-between gap-3">
            <div>
              <div className="text-[14px] font-semibold">{t('settings.penOnly')}</div>
              <div className="text-[12.5px] text-[var(--qz-text-secondary)]">
                {t('writing.settings.penOnlyDesc')}
              </div>
            </div>
            <input
              type="checkbox"
              checked={store.penOnly}
              onChange={(e) => store.setPenOnly(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--qz-primary)]"
            />
          </label>

          <div className="space-y-1.5 border-t border-[var(--qz-border)] pt-3">
            <div className="flex items-center justify-between text-[14px]">
              <span className="font-semibold">{t('settings.tolerance')}</span>
              <span className="qz-tabular text-[13px] text-[var(--qz-text-secondary)]">
                {store.tolerancePercent}% (leniency {mapToleranceToLeniency(store.tolerancePercent)})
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

          <div className="space-y-1 border-t border-[var(--qz-border)] pt-3 text-[13px]">
            <div className="font-semibold">Viết nối nét (connectedStrokesV1)</div>
            <div className="text-[var(--qz-text-secondary)]">
              Đang tắt (Off) — chưa bật chế độ nối nét thử nghiệm vì chưa có corpus kiểm chứng TP/FP đạt ngưỡng PR6.
            </div>
          </div>
        </Card>

        {/* Data Management links */}
        <Card className="divide-y divide-[var(--qz-border)] p-0">
          <Link
            to="/known"
            className="flex items-center justify-between px-4 py-3.5 text-[14px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
          >
            <span>Khai báo chữ/từ đã biết (CSV / văn bản)</span>
            <ArrowRight size={16} className="text-[var(--qz-text-secondary)]" />
          </Link>
          <Link
            to="/backup"
            className="flex items-center justify-between px-4 py-3.5 text-[14px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
          >
            <span>Sao lưu, khôi phục & xóa dữ liệu</span>
            <ArrowRight size={16} className="text-[var(--qz-text-secondary)]" />
          </Link>
          <Link
            to="/offline"
            className="flex items-center justify-between px-4 py-3.5 text-[14px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
          >
            <span>Ngoại tuyến & gói dữ liệu</span>
            <ArrowRight size={16} className="text-[var(--qz-text-secondary)]" />
          </Link>
          <Link
            to="/rules"
            className="flex items-center justify-between px-4 py-3.5 text-[14px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
          >
            <span>Quy tắc bút thuận</span>
            <ArrowRight size={16} className="text-[var(--qz-text-secondary)]" />
          </Link>
        </Card>

        <Card className="space-y-2 text-[13px]">
          <h2 className="text-[15px] font-semibold">{t('settings.dataInfo')}</h2>
          <p className="leading-relaxed text-[var(--qz-text-secondary)]">
            Gói khởi đầu gồm 20 chữ đã xác minh cục bộ trong <code>public/data/characters/</code>. Chưa bao gồm kho HSK đầy đủ hoặc CC-CEDICT toàn phần.
          </p>
          <div className="pt-1 text-[12px] text-[var(--qz-text-secondary)]">
            <strong className="text-[var(--qz-text)]">{t('settings.attributions')}:</strong> Hanzi
            Writer (MIT), hanzi-writer-data / Make Me a Hanzi (Arphic Public License — xem{' '}
            <code>THIRD_PARTY_NOTICES.md</code>).
          </div>
        </Card>
      </div>
    </PageShell>
  )
}
