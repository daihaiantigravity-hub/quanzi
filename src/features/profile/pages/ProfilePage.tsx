import { Camera, HelpCircle } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { usePreferencesStore } from '../../../core/preferences/preferencesStore'

export function ProfilePage() {
  const displayName = usePreferencesStore((s) => s.profileDisplayName)
  const avatarDataUrl = usePreferencesStore((s) => s.profileAvatarDataUrl)
  const update = usePreferencesStore((s) => s.update)

  const [nameDraft, setNameDraft] = useState(displayName)
  const [avatarDraft, setAvatarDraft] = useState<string | null>(avatarDataUrl)
  const [savedToast, setSavedToast] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const initial = (nameDraft.trim()[0] ?? 'Q').toUpperCase()

  const handleFileChange = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/') || file.type === 'image/svg+xml') return
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxSide = 256
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.drawImage(img, 0, 0, w, h)
        setAvatarDraft(canvas.toDataURL('image/jpeg', 0.82))
      }
      if (typeof reader.result === 'string') img.src = reader.result
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    const cleaned = nameDraft.trim().slice(0, 40) || 'Người học'
    await update('profileDisplayName', cleaned)
    await update('profileAvatarDataUrl', avatarDraft)
    setNameDraft(cleaned)
    setSavedToast(true)
    window.setTimeout(() => setSavedToast(false), 2000)
  }

  return (
    <PageShell title="Hồ sơ" backTo="/home">
      <div className="space-y-4">
        <Card className="flex flex-col items-center gap-4 py-6">
          <div className="relative">
            {avatarDraft ? (
              <img
                src={avatarDraft}
                alt={nameDraft}
                className="h-24 w-24 rounded-full border border-[var(--qz-border)] object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--qz-primary)] text-[36px] font-bold text-[var(--qz-primary-contrast)]">
                {initial}
              </div>
            )}
            <button
              type="button"
              aria-label="Đổi ảnh đại diện"
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface)] text-[var(--qz-text)] shadow-sm hover:bg-[var(--qz-surface-muted)]"
            >
              <Camera size={15} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
          </div>

          <div className="w-full max-w-[320px] space-y-1.5">
            <label className="text-[13px] font-medium text-[var(--qz-text-secondary)]">Tên hiển thị</label>
            <input
              type="text"
              maxLength={40}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3.5 py-2.5 text-[15px]"
            />
          </div>

          <Button variant="primary" className="w-full max-w-[320px] rounded-full" onClick={() => void handleSave()}>
            {savedToast ? 'Đã lưu hồ sơ' : 'Lưu hồ sơ'}
          </Button>
        </Card>

        <Link
          to="/help"
          className="flex items-center justify-center gap-2 rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface)] px-5 py-3 text-[14.5px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
        >
          <HelpCircle size={17} />
          <span>Hướng dẫn sử dụng MíngQuán</span>
        </Link>
      </div>
    </PageShell>
  )
}
