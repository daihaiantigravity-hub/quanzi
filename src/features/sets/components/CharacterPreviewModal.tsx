import { Check, Volume2 } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { speakChinese } from '../../../core/audio/tts'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'
import type { PracticeItem, ScriptSystem } from '../../../types/domain.types'

export interface CharacterPreviewModalProps {
  open: boolean
  item: PracticeItem | null
  script: ScriptSystem
  isLearned: boolean
  runnable: boolean
  customMeaning?: string
  onClose: () => void
  onStart: (item: PracticeItem, mode: 'learn' | 'practice') => void
}

export function CharacterPreviewModal({
  open,
  item,
  script,
  isLearned,
  runnable,
  customMeaning,
  onClose,
  onStart,
}: CharacterPreviewModalProps) {
  const showHanViet = useWritingDemoStore((s) => s.showHanViet)
  if (!item) return null

  const activeText = script === 'traditional' ? item.traditional : item.simplified
  const meaning = customMeaning || item.meaningVi || item.meaningEn || 'Chưa có nghĩa'

  return (
    <Modal open={open} onClose={onClose} showCloseButton maxWidthClass="max-w-[340px]">
      <div className="flex flex-col items-center text-center">
        <div className="qz-hanzi-serif my-3 text-[64px] font-normal leading-tight text-[var(--qz-text)]">
          {activeText}
        </div>

        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            aria-label="Phát âm"
            onClick={() => speakChinese(activeText, script)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] text-[var(--qz-text)] hover:bg-[var(--qz-surface-muted)]"
          >
            <Volume2 size={15} />
          </button>
          <span className="text-[18px] font-semibold">{item.pinyin || '—'}</span>
        </div>

        {showHanViet && item.hanViet && (
          <div className="mt-1 text-[12px] text-[var(--qz-text-secondary)]">
            Hán Việt: {item.hanViet}
          </div>
        )}

        <p className="mt-2.5 max-w-[280px] text-[14px] leading-relaxed text-[var(--qz-text-secondary)]">
          {meaning}
        </p>

        {isLearned && (
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[var(--qz-surface-muted)] px-2.5 py-1 text-[12px] font-medium text-[var(--qz-success)]">
            <Check size={13} />
            <span>Đã học</span>
          </div>
        )}

        {!runnable && (
          <p className="mt-2 text-[12px] text-[var(--qz-warning)]">
            Chưa có dữ liệu nét cho mục này.
          </p>
        )}

        <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
          <Button variant="secondary" className="rounded-full" onClick={onClose}>
            Đóng
          </Button>
          <Button
            variant="primary"
            className="rounded-full"
            disabled={!runnable}
            onClick={() => onStart(item, isLearned ? 'practice' : 'learn')}
          >
            {isLearned ? 'Luyện' : 'Học'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
