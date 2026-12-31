import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { BASIC_SET, buildSessionQueue } from '../../../data/basicSet'
import { usePreferencesStore } from '../../../core/preferences/preferencesStore'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type { LocaleCode, ScriptSystem } from '../../../types/domain.types'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

const LANGUAGES: Array<{ code: LocaleCode; label: string; noteKey: string }> = [
  { code: 'vi', label: 'Tiếng Việt', noteKey: 'onboarding.languageVietnameseNote' },
  { code: 'en', label: 'English', noteKey: 'onboarding.languageEnglishNote' },
  { code: 'zh', label: '中文', noteKey: 'onboarding.languageChineseNote' },
]

export function OnboardingPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const store = useWritingDemoStore()
  const completePreferences = usePreferencesStore((state) => state.completeOnboarding)

  const [step, setStep] = useState<'welcome' | 'privacy'>('welcome')
  const [selectedLang, setSelectedLang] = useState<LocaleCode>(store.locale)
  const [selectedScript, setSelectedScript] = useState<ScriptSystem>(store.scriptSystem)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState(false)

  const handleLangChange = (code: LocaleCode) => {
    setSelectedLang(code)
    void i18n.changeLanguage(code)
  }

  const persistSetup = async () => {
    await studyRepository.ensureFirstRunGoal()
    await completePreferences(selectedLang, selectedScript)
    store.completeOnboarding(selectedLang, selectedScript)
  }

  const handleContinue = async () => {
    if (starting) return
    setStarting(true)
    setError(false)
    try {
      await persistSetup()
      const sessionId = `tutorial-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
      const queue = buildSessionQueue({
        mode: 'tutorial',
        setId: BASIC_SET.id,
        learnedItemIds: new Set(),
      })
      await studyRepository.createSession({
        sessionId,
        mode: 'tutorial',
        setId: BASIC_SET.id,
        queue,
        script: selectedScript,
      })
      navigate(`/study/${sessionId}`)
    } catch {
      setError(true)
    } finally {
      setStarting(false)
    }
  }

  const handleSkip = async () => {
    if (starting) return
    setStarting(true)
    setError(false)
    try {
      await persistSetup()
      navigate('/home', { replace: true })
    } catch {
      setError(true)
    } finally {
      setStarting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--qz-bg)] text-[var(--qz-text)]">
      <main
        className="mx-auto w-full max-w-[472px] flex-1 px-5 pb-8 pt-[clamp(24px,6vh,48px)]"
        style={{
          width: '100%',
          maxWidth: 472,
          marginInline: 'auto',
          paddingInline: 20,
          paddingTop: 'clamp(24px, 6vh, 48px)',
        }}
      >
        {step === 'welcome' ? (
          <>
            <h1 className="m-0 text-center text-[24px] font-bold leading-[1.25] tracking-tight">
              {t('onboarding.title')}
            </h1>

            <section className="mt-[30px]" aria-labelledby="onboarding-language-title">
              <h2 id="onboarding-language-title" className="m-0 text-[16px] font-semibold leading-6">
                {t('onboarding.language')}
              </h2>
              <p className="mb-0 mt-1 text-[15px] leading-[1.4] text-[var(--qz-text-secondary)]">
                {t('onboarding.desc')}
              </p>
              <div className="mt-[16px] space-y-[14px]">
                {LANGUAGES.map((language) => (
                  <label key={language.code} className="flex min-h-[50px] cursor-pointer items-start gap-3 py-1.5">
                    <input
                      type="radio"
                      name="app-language"
                      value={language.code}
                      checked={selectedLang === language.code}
                      onChange={() => handleLangChange(language.code)}
                      className="mt-[3px] h-[18px] w-[18px] shrink-0 accent-[var(--qz-primary)]"
                    />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-[16px] leading-5">{language.label}</span>
                      <span className="text-[13px] leading-[1.35] text-[var(--qz-text-secondary)]">
                        {t(language.noteKey)}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </section>

            <section className="mt-[28px]" aria-labelledby="onboarding-script-title">
              <h2 id="onboarding-script-title" className="m-0 text-[16px] font-semibold leading-6">
                {t('onboarding.script')}
              </h2>
              <p className="mb-0 mt-1 text-[15px] leading-[1.4] text-[var(--qz-text-secondary)]">
                {t('onboarding.scriptDescription')}
              </p>
              <div className="mt-[16px] space-y-[14px]">
                {([
                  { value: 'simplified', label: t('onboarding.simplified'), note: '学习汉字' },
                  { value: 'traditional', label: t('onboarding.traditional'), note: '學習漢字' },
                ] as const).map((script) => (
                  <label key={script.value} className="flex min-h-[50px] cursor-pointer items-start gap-3 py-1.5">
                    <input
                      type="radio"
                      name="character-script"
                      value={script.value}
                      checked={selectedScript === script.value}
                      onChange={() => setSelectedScript(script.value)}
                      className="mt-[3px] h-[18px] w-[18px] shrink-0 accent-[var(--qz-primary)]"
                    />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-[16px] leading-5">{script.label}</span>
                      <span className="text-[13px] leading-[1.35] text-[var(--qz-text-secondary)]">{script.note}</span>
                    </span>
                  </label>
                ))}
              </div>
            </section>
          </>
        ) : (
          <section aria-labelledby="onboarding-privacy-title" className="pt-1">
            <h1 id="onboarding-privacy-title" className="m-0 text-[24px] font-bold leading-tight tracking-tight">
              Quyền riêng tư
            </h1>
            <p className="mb-0 mt-4 text-[16px] leading-[1.5]">
              MíngQuán lưu tiến độ học trên thiết bị này. Ứng dụng không gửi thống kê sử dụng và không yêu cầu tạo tài khoản.
            </p>
            <p className="mb-0 mt-4 text-[16px] leading-[1.5]">
              Sau bước này, bạn sẽ thử viết chữ 一. Hoàn thành hướng dẫn sẽ chuẩn bị sẵn Trang chủ và Tiến độ cùng mục tiêu 100 chữ trong 31 ngày.
            </p>
          </section>
        )}
      </main>

      <footer className="mt-auto bg-[var(--qz-bg)] px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
        <div
          className="mx-auto flex w-full max-w-[432px] flex-col gap-1"
          style={{ width: '100%', maxWidth: 432, marginInline: 'auto' }}
        >
          {error && (
            <p role="alert" className="mb-2 text-center text-[13px] text-[var(--qz-error)]">
              Không thể lưu thiết lập. Hãy thử lại.
            </p>
          )}
          {step === 'welcome' ? (
            <Button
              variant="primary"
              size="lg"
              className="!min-h-[52px] w-full !rounded-full"
              onClick={() => setStep('privacy')}
            >
              {t('onboarding.continue')}
            </Button>
          ) : (
            <>
              <Button
                variant="primary"
                size="lg"
                className="!min-h-[52px] w-full !rounded-full"
                disabled={starting}
                onClick={() => void handleContinue()}
              >
                {starting ? 'Đang chuẩn bị…' : t('onboarding.startTutorial')}
              </Button>
              <button
                type="button"
                disabled={starting}
                onClick={() => void handleSkip()}
                className="min-h-[42px] cursor-pointer border-0 bg-transparent text-[14px] text-[var(--qz-text-secondary)] disabled:opacity-40"
              >
                Bỏ qua hướng dẫn
              </button>
            </>
          )}
        </div>
      </footer>
    </div>
  )
}
