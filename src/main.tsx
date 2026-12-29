import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './locales/i18n'
import './styles/tailwind.css'
import './styles/tokens.css'
import './styles/global.scss'
import App from './app/App'

// DATA-OFFLINE §D4: Register Service Worker ONLY in production builds (never Vite dev)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Safe no-op if SW registration is blocked by browser policy
    })
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
