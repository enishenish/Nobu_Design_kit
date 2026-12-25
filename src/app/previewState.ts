import { createPreviewUrl, isTheme, readPreviewLocation } from './previewLocation'
import type { PreviewChange, ThemePreference } from './previewLocation'

export { isTheme, readPreviewLocation }
export type { ThemePreference }
export const themeStorageKey = 'design-kit.theme'
const locationEvent = 'design-kit:location'

export function readSavedTheme(): ThemePreference | null {
  try {
    const value = localStorage.getItem(themeStorageKey)
    return isTheme(value) ? value : null
  } catch { return null }
}

export function subscribeToLocation(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener('hashchange', onChange)
  window.addEventListener(locationEvent, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener('hashchange', onChange)
    window.removeEventListener(locationEvent, onChange)
  }
}

export function changePreviewUrl(change: PreviewChange) {
  const current = readPreviewLocation(window.location.href)
  if (change.type === 'channel' && current.channelId === change.value) return
  if (change.type === 'scenario' && current.scenario === change.value) return
  if (change.type === 'screen' && current.activeScreen === change.value) return
  const href = createPreviewUrl(window.location.href, change)
  if (href === window.location.href) return
  if (change.type === 'theme' || change.type === 'reset') window.history.replaceState(null, '', href)
  else window.history.pushState(null, '', href)
  window.dispatchEvent(new Event(locationEvent))
}

const darkQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null
export const readSystemDark = () => darkQuery?.matches ?? true
export function subscribeToSystemTheme(onChange: () => void) {
  darkQuery?.addEventListener('change', onChange)
  return () => darkQuery?.removeEventListener('change', onChange)
}
