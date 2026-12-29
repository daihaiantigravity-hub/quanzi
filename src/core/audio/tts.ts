import type { ScriptSystem } from '../../types/domain.types'

/**
 * Pronounces Chinese text using the browser's Web Speech API.
 * Silently no-ops if speechSynthesis is unavailable (never throws console errors).
 */
export function speakChinese(text: string, script: ScriptSystem = 'simplified'): boolean {
  const clean = text.trim()
  if (!clean || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false
  }
  try {
    const synth = window.speechSynthesis
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(clean)
    utterance.lang = script === 'traditional' ? 'zh-TW' : 'zh-CN'
    utterance.rate = 0.88
    synth.speak(utterance)
    return true
  } catch {
    return false
  }
}

export function triggerHaptic(kind: 'light' | 'error' | 'success'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    if (kind === 'light') navigator.vibrate(15)
    else if (kind === 'success') navigator.vibrate([18, 40, 18])
    else navigator.vibrate([35, 30, 35])
  } catch {
    // Ignore on restricted browsers
  }
}
