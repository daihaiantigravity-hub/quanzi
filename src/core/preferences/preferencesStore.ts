import { create } from 'zustand'
import { quanziDb } from '../../database/db'
import {
  DEFAULT_VISIBLE_BUILTIN_SET_IDS,
  LEGACY_DEFAULT_VISIBLE_BUILTIN_SET_IDS,
  PREVIOUS_DEFAULT_VISIBLE_BUILTIN_SET_IDS,
} from './defaultVisibleSetIds'
import type { LocaleCode, ScriptSystem, StrokeVisualType, WritingMode } from '../../types/domain.types'

export type GridStyle = 'rice' | 'cross' | 'circle'

export type ThemeMode = 'system' | 'light' | 'dark'
export type BgPreset = 'rice' | 'white' | 'cream' | 'bamboo'
export type AccentPreset = 'ink' | 'indigo' | 'bamboo' | 'vermilion'

export interface AppPreferences {
  onboardingCompleted: boolean
  locale: LocaleCode
  scriptSystem: ScriptSystem
  themeMode: ThemeMode
  bgPreset: BgPreset
  accentPreset: AccentPreset
  invertColors: boolean
  groupSize: number
  strokeWidth: number
  showGrid: boolean
  autoPronounce: boolean
  hapticsEnabled: boolean
  visibleBuiltinSetIds: string[] | null
  recentSetIds: string[]
  profileDisplayName: string
  profileAvatarDataUrl: string | null
  writingMode: WritingMode
  strokeType: StrokeVisualType
  tolerancePercent: number
  penOnly: boolean
  autoAdvance: boolean
  showPinyin: boolean
  showMeaning: boolean
  showHanViet: boolean
  showComponents: boolean
  gridStyle: GridStyle
}

const DEFAULT_PREFS: AppPreferences = {
  onboardingCompleted: false,
  locale: 'vi',
  scriptSystem: 'simplified',
  themeMode: 'light',
  bgPreset: 'rice',
  accentPreset: 'ink',
  invertColors: false,
  groupSize: 10,
  strokeWidth: 12,
  showGrid: true,
  autoPronounce: true,
  hapticsEnabled: true,
  visibleBuiltinSetIds: DEFAULT_VISIBLE_BUILTIN_SET_IDS,
  recentSetIds: [],
  profileDisplayName: 'Người học',
  profileAvatarDataUrl: null,
  writingMode: 'guidedNeat',
  strokeType: 'calligraphy',
  tolerancePercent: 50,
  penOnly: false,
  autoAdvance: false,
  showPinyin: true,
  showMeaning: true,
  showHanViet: true,
  showComponents: true,
  gridStyle: 'rice',
}

interface PreferencesState extends AppPreferences {
  hydrated: boolean
  hydrate: () => Promise<void>
  update: <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => Promise<void>
  completeOnboarding: (locale: LocaleCode, scriptSystem: ScriptSystem) => Promise<void>
  pushRecentSet: (setId: string) => Promise<void>
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  ...DEFAULT_PREFS,
  hydrated: false,

  hydrate: async () => {
    try {
      const rows = await quanziDb.preferences.toArray()
      const patch: Partial<AppPreferences> = {}
      for (const row of rows) {
        if (row.key in DEFAULT_PREFS) {
          ;(patch as Record<string, unknown>)[row.key] = row.value
        }
      }
      if ((patch.themeMode as string | undefined) === 'duotone') {
        patch.themeMode = 'light'
        await quanziDb.preferences.put({ key: 'themeMode', value: 'light', updatedAt: Date.now() })
      }
      const savedVisibleIds = patch.visibleBuiltinSetIds
      if (
        Array.isArray(savedVisibleIds) &&
        (isSameIdList(savedVisibleIds, LEGACY_DEFAULT_VISIBLE_BUILTIN_SET_IDS) ||
          isSameIdList(savedVisibleIds, PREVIOUS_DEFAULT_VISIBLE_BUILTIN_SET_IDS))
      ) {
        patch.visibleBuiltinSetIds = DEFAULT_VISIBLE_BUILTIN_SET_IDS
        await quanziDb.preferences.put({
          key: 'visibleBuiltinSetIds',
          value: DEFAULT_VISIBLE_BUILTIN_SET_IDS,
          updatedAt: Date.now(),
        })
      }
      set({ ...patch, hydrated: true })
    } catch {
      set({ hydrated: true })
    }
  },

  update: async (key, value) => {
    set({ [key]: value } as Partial<PreferencesState>)
    try {
      await quanziDb.preferences.put({ key, value, updatedAt: Date.now() })
    } catch {
      // Keep UI responsive even in restricted test sandboxes
    }
  },

  completeOnboarding: async (locale, scriptSystem) => {
    const values: Array<[keyof AppPreferences, AppPreferences[keyof AppPreferences]]> = [
      ['locale', locale],
      ['scriptSystem', scriptSystem],
      ['autoPronounce', true],
      ['onboardingCompleted', true],
    ]
    await quanziDb.transaction('rw', quanziDb.preferences, async () => {
      for (const [key, value] of values) {
        await quanziDb.preferences.put({ key, value, updatedAt: Date.now() })
      }
    })
    set({ locale, scriptSystem, autoPronounce: true, onboardingCompleted: true })
  },

  pushRecentSet: async (setId) => {
    const prev = get().recentSetIds
    const next = [setId, ...prev.filter((id) => id !== setId)].slice(0, 6)
    await get().update('recentSetIds', next)
  },
}))

function isSameIdList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index])
}
