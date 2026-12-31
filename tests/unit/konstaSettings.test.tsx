import 'fake-indexeddb/auto'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../src/app/providers'
import { ChoicePicker } from '../../src/components/ui/ChoicePicker'
import { ToggleRow } from '../../src/components/ui/SettingsRows'
import { usePreferencesStore } from '../../src/core/preferences/preferencesStore'
import { SettingsPage } from '../../src/features/settings/pages/SettingsPage'

afterEach(() => {
  usePreferencesStore.setState({ themeMode: 'duotone', bgPreset: 'rice', invertColors: false })
  document.documentElement.classList.remove('dark')
})

describe('Konsta settings integration', () => {
  it('updates a Konsta toggle once for a click', () => {
    const onChange = vi.fn()
    render(<AppProviders><ToggleRow label="Tự phát âm" checked={false} onChange={onChange} /></AppProviders>)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Tự phát âm' }))
    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('selects one choice and reports its current value', () => {
    const onChange = vi.fn()
    render(<ChoicePicker open title="Màu nền" value="rice" options={[{ value: 'rice', label: 'Giấy ngà' }, { value: 'white', label: 'Trắng' }]} onChange={onChange} onClose={() => {}} />)
    expect(screen.getByRole('radio', { name: 'Giấy ngà' })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(screen.getByRole('radio', { name: 'Trắng' }))
    expect(onChange).toHaveBeenCalledWith('white')
  })

  it('applies a selected appearance preference through the Settings page', () => {
    render(<MemoryRouter><AppProviders><SettingsPage /></AppProviders></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: /Màu nền/ }))
    fireEvent.click(screen.getByRole('radio', { name: 'Trắng' }))
    expect(usePreferencesStore.getState().bgPreset).toBe('white')
    expect(document.documentElement.getAttribute('data-theme')).toBe('white')
  })
})
