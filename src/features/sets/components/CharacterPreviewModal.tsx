import { Volume2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { speakChinese } from '../../../core/audio/tts'
import { getLocalizedMeaning } from '../../../core/i18n/meaning'
import type { PracticeItem, ScriptSystem } from '../../../types/domain.types'

export interface CharacterPreviewModalProps {
  open: boolean
  onClose: () => void
  item: PracticeItem | null
  script: ScriptSystem
  isLearned: boolean
  runnable: boolean
  customMeaning?: string
  onStart: (item: PracticeItem, mode: 'learn' | 'practice') => void | Promise<void>
}

export function CharacterPreviewModal({
  open,
  onClose,
  item,
  script,
  isLearned,
  runnable,
  customMeaning,
  onStart,
}: CharacterPreviewModalProps) {
  const { t, i18n } = useTranslation()
  const [isSpeaking, setIsSpeaking] = useState(false)

  if (!item) return null

  const character = script === 'traditional' ? item.traditional : item.simplified
  const pinyin = item.pinyin
  const language = (i18n.resolvedLanguage ?? i18n.language).split('-')[0]
  const meaning = customMeaning || getLocalizedMeaning(item, language)

  const handleSpeak = () => {
    if (isSpeaking) return
    setIsSpeaking(true)
    speakChinese(character, script)
    // Reset after a short delay
    setTimeout(() => setIsSpeaking(false), 800)
  }

  const handlePrimaryAction = () => {
    if (!runnable) {
      onClose()
      return
    }
    const mode = isLearned ? 'practice' : 'learn'
    void onStart(item, mode)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      showCloseButton
      maxWidthClass="max-w-[360px]"
    >
      <div className="space-y-5 py-2">
        {/* Large character with speaker button */}
        <div className="flex items-start justify-center gap-3">
          <div className="qz-hanzi-serif text-[88px] font-normal leading-none text-[var(--qz-text)]">
            {character}
          </div>
          <button
            type="button"
            aria-label={t('sets.preview.speak')}
            onClick={handleSpeak}
            disabled={isSpeaking}
            className="mt-2 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--qz-surface-muted)] text-[var(--qz-text)] transition-opacity hover:bg-[var(--qz-surface-elevated)] disabled:opacity-50"
          >
            <Volume2 size={18} />
          </button>
        </div>

        {/* Pinyin */}
        {pinyin && (
          <div className="text-center text-[17px] font-medium text-[var(--qz-text-secondary)]">
            {pinyin}
          </div>
        )}

        {/* Meaning */}
        {meaning && (
          <div className="rounded-[14px] bg-[var(--qz-surface-elevated)] px-4 py-3 text-center text-[14.5px] leading-relaxed text-[var(--qz-text)]">
            {meaning}
          </div>
        )}

        {/* Learned badge */}
        {isLearned && (
          <div className="flex items-center justify-center gap-1.5 text-[13px] font-medium text-[var(--qz-success)]">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--qz-success)] text-white">
              ✓
            </span>
            <span>{t('sets.preview.learned')}</span>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2 pt-1">
          <Button
            variant="primary"
            className="w-full rounded-full"
            onClick={handlePrimaryAction}
            disabled={!runnable}
          >
            {isLearned ? t('sets.preview.practice') : t('sets.preview.learn')}
          </Button>
          <Button
            variant="secondary"
            className="w-full rounded-full"
            onClick={onClose}
          >
            {t('sets.preview.close')}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
