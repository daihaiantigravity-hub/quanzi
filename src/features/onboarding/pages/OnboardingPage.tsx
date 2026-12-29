import { ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { BASIC_SET, buildSessionQueue } from '../../../data/basicSet'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type { LocaleCode, ScriptSystem } from '../../../types/domain.types'
import { cn } from '../../../utils/cn'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

const LANGUAGES: Array<{ code: LocaleCode; label: string }> = [
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' },
]

export function OnboardingPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const store = useWritingDemoStore()

  const [selectedLang, setSelectedLang] = useState<LocaleCode>(store.locale)
  const [selectedScript, setSelectedScript] = useState<ScriptSystem>(store.scriptSystem)
  const [starting, setStarting] = useState(false)

  const handleLangChange = (code: LocaleCode) => {
    setSelectedLang(code)
    void i18n.changeLanguage(code)
  }

  // PR3 C1 / T19: Start a real isolated tutorial session for 一 (NO QA demo tools!)
  const handleContinue = async () => {
    if (starting) return
    setStarting(true)
    try {
      store.completeOnboarding(selectedLang, selectedScript)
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
    } finally {
      setStarting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--qz-bg)] px-4 py-8 text-[var(--qz-text)]">
      <div className="w-full max-w-[420px] space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="qz-hanzi-serif mb-3 flex h-16 w-16 items-center justify-center rounded-[18px] border border-[var(--qz-border-strong)] bg-[var(--qz-surface)] text-[34px] font-bold">
            全
          </div>
          <h1 className="text-[24px] font-bold tracking-tight">{t('onboarding.title')}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--qz-text-secondary)]">
            {t('onboarding.desc')}
          </p>
        </div>

        <Card className="space-y-5 p-5">
          <div className="space-y-2">
            <div className="text-[14px] font-semibold">{t('onboarding.language')}</div>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLangChange(lang.code)}
                  className={cn(
                    'min-h-[44px] cursor-pointer rounded-[12px] border text-[13px] font-medium transition-colors',
                    selectedLang === lang.code
                      ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                      : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] hover:bg-[var(--qz-surface-muted)]',
                  )}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[14px] font-semibold">{t('onboarding.script')}</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedScript('simplified')}
                className={cn(
                  'min-h-[46px] cursor-pointer rounded-[12px] border text-[14px] font-medium transition-colors',
                  selectedScript === 'simplified'
                    ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                    : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] hover:bg-[var(--qz-surface-muted)]',
                )}
              >
                {t('onboarding.simplified')} (国学)
              </button>
              <button
                type="button"
                onClick={() => setSelectedScript('traditional')}
                className={cn(
                  'min-h-[46px] cursor-pointer rounded-[12px] border text-[14px] font-medium transition-colors',
                  selectedScript === 'traditional'
                    ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                    : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] hover:bg-[var(--qz-surface-muted)]',
                )}
              >
                {t('onboarding.traditional')} (國學)
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-[12px] bg-[var(--qz-surface-muted)] p-3 text-[12.5px] text-[var(--qz-text-secondary)]">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[var(--qz-success)]" />
            <span>{t('onboarding.privacyNote')}</span>
          </div>
        </Card>

        <div className="flex flex-col gap-2">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            disabled={starting}
            onClick={() => void handleContinue()}
          >
            {t('onboarding.continue')}
          </Button>
          <Button
            variant="ghost"
            size="md"
            className="w-full"
            onClick={() => {
              store.completeOnboarding(selectedLang, selectedScript)
              navigate('/home')
            }}
          >
            {t('onboarding.skipToHome')}
          </Button>
        </div>
      </div>
    </div>
  )
}
