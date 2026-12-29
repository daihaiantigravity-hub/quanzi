import 'fake-indexeddb/auto'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import '../../src/locales/i18n'
import { AppProviders } from '../../src/app/providers'
import { Modal } from '../../src/components/ui/Modal'
import { SettingsPage } from '../../src/features/settings/pages/SettingsPage'
import { BackupPage } from '../../src/features/backup/pages/BackupPage'
import { KnownImportPage } from '../../src/features/known/pages/KnownImportPage'

const FORBIDDEN_TERMS = [
  /\bconnectedStrokesV1\b/i,
  /\bTP\/FP\b/i,
  /\bleniency\b/i,
  /\bschemaVersion\b/i,
  /\bSHA-256\b/i,
  /THIRD_PARTY_NOTICES\.md/i,
  /public\/data\/characters\//i,
]

describe('Final Phase D: Overlay Escape stack & Clean learner copy (Z32/Z33)', () => {
  it('Escape closes only the topmost nested Modal', () => {
    const closeOuter = vi.fn()
    const closeInner = vi.fn()

    render(
      <>
        <Modal open title="Outer" onClose={closeOuter}>
          <p>Outer body</p>
        </Modal>
        <Modal open title="Inner" onClose={closeInner}>
          <p>Inner body</p>
        </Modal>
      </>,
    )

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(closeInner).toHaveBeenCalledTimes(1)
    expect(closeOuter).not.toHaveBeenCalled()
  })

  it('SettingsPage has zero technical jargon leaking to learner UI', () => {
    render(
      <MemoryRouter>
        <AppProviders>
          <SettingsPage />
        </AppProviders>
      </MemoryRouter>,
    )
    const text = document.body.textContent ?? ''
    for (const pat of FORBIDDEN_TERMS) {
      expect(text).not.toMatch(pat)
    }
    expect(screen.getByRole('heading', { name: 'Giao diện' })).toBeInTheDocument()
    expect(screen.getByText('Đảo màu')).toBeInTheDocument()
    expect(screen.getByText('Số thẻ mỗi nhóm')).toBeInTheDocument()
    expect(screen.getByText('Nguồn dữ liệu')).toBeInTheDocument()
  })

  it('BackupPage and KnownImportPage expose clean Vietnamese copy', () => {
    const { unmount } = render(
      <MemoryRouter>
        <AppProviders>
          <BackupPage />
        </AppProviders>
      </MemoryRouter>,
    )
    const backupText = document.body.textContent ?? ''
    for (const pat of FORBIDDEN_TERMS) {
      expect(backupText).not.toMatch(pat)
    }
    unmount()

    render(
      <MemoryRouter>
        <AppProviders>
          <KnownImportPage />
        </AppProviders>
      </MemoryRouter>,
    )
    expect(screen.getByRole('button', { name: /Nhập/ })).toBeInTheDocument()
  })
})
