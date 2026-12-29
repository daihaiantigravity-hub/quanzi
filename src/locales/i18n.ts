import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { enCommon } from './en/common'
import { viCommon } from './vi/common'
import { zhCommon } from './zh/common'

export const DEFAULT_LOCALE = 'vi'

void i18n.use(initReactI18next).init({
  resources: {
    vi: { translation: viCommon },
    en: { translation: enCommon },
    zh: { translation: zhCommon },
  },
  lng: DEFAULT_LOCALE,
  fallbackLng: 'vi',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
