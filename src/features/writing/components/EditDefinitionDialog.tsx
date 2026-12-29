import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'

export interface EditDefinitionDialogProps {
  open: boolean
  title: string
  defaultMeaning: string
  initialValue: string
  onClose: () => void
  onSave: (value: string) => void
}

function EditDefinitionForm({
  defaultMeaning,
  initialValue,
  onClose,
  onSave,
}: Pick<EditDefinitionDialogProps, 'defaultMeaning' | 'initialValue' | 'onClose' | 'onSave'>) {
  const [draft, setDraft] = useState(initialValue)

  return (
    <div className="space-y-3">
      <p className="text-[12.5px] text-[var(--qz-text-secondary)]">
        Để trống rồi bấm Lưu để quay về nghĩa mặc định. Thao tác này không làm mất nét đang vẽ.
      </p>
      <textarea
        rows={3}
        maxLength={500}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={defaultMeaning}
        className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-3 text-[14px]"
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={onClose}>
          Hủy
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            onSave(draft.trim().slice(0, 500))
            onClose()
          }}
        >
          Lưu
        </Button>
      </div>
    </div>
  )
}

export function EditDefinitionDialog({
  open,
  title,
  defaultMeaning,
  initialValue,
  onClose,
  onSave,
}: EditDefinitionDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={`Sửa nghĩa riêng · ${title}`} showCloseButton maxWidthClass="max-w-[380px]">
      {open && (
        <EditDefinitionForm
          key={`${title}-${initialValue}`}
          defaultMeaning={defaultMeaning}
          initialValue={initialValue}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  )
}
