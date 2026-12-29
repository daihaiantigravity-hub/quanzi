import { useEffect, type ReactNode } from 'react'
import { useWritingDemoStore } from '../features/writing/stores/writingDemo.store'

export function AppProviders({ children }: { children: ReactNode }) {
  const theme = useWritingDemoStore((s) => s.theme)
  const locale = useWritingDemoStore((s) => s.locale)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale)
  }, [locale])

  return children
}
