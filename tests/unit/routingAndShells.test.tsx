import 'fake-indexeddb/auto'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import '../../src/locales/i18n'
import { AppProviders } from '../../src/app/providers'
import { HomePage } from '../../src/features/home/pages/HomePage'
import { SetsPage } from '../../src/features/sets/pages/SetsPage'

describe('AppShell, HomePage & SetsPage (PR3/PR4/PR5)', () => {
  it('renders Vietnamese primary navigation and real actions on Home without fake offline/M2 text', async () => {
    render(
      <MemoryRouter initialEntries={['/home']}>
        <AppProviders>
          <HomePage />
        </AppProviders>
      </MemoryRouter>,
    )

    expect(screen.getByText('MíngQuán')).toBeInTheDocument()
    const nav = within(
      screen.getByRole('navigation', { name: 'Điều hướng chính' }),
    )
    expect(nav.getByRole('link', { name: 'Trang chủ' })).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'Bộ chữ' })).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'Tiến độ' })).toBeInTheDocument()

    expect(await screen.findByText('Bắt đầu học: Cơ bản')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Tôi đã biết một số chữ' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Luyện tự do')).toBeInTheDocument()
    expect(screen.getByText('Tra cứu chữ')).toBeInTheDocument()
    expect(screen.queryByText(/Sẵn sàng ngoại tuyến/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Phòng thử/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Nhận diện/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Bút thuận/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/T14/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Phase 01/i)).not.toBeInTheDocument()
  })

  it('SetsPage renders library set card and Built-in / Custom switch', async () => {
    render(
      <MemoryRouter initialEntries={['/sets']}>
        <AppProviders>
          <SetsPage />
        </AppProviders>
      </MemoryRouter>,
    )

    expect(await screen.findByText('Cơ bản')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Thư viện' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Bộ của tôi/ }),
    ).toBeInTheDocument()
    expect(await screen.findByText('13 thẻ')).toBeInTheDocument()
  })
})
