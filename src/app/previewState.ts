export type ThemePreference = 'dark' | 'light' | 'system'
export const themeStorageKey = 'design-kit.theme'
const locationEvent = 'design-kit:location'
const defaultScreen = 'components' as const
const plannedScreens = new Set(['chat', 'logs', 'portfolio'])

export function isTheme(value: string | null): value is ThemePreference {
  return value === 'dark' || value === 'light' || value === 'system'
}

export function readSavedTheme(): ThemePreference | null {
  try {
    const value = localStorage.getItem(themeStorageKey)
    return isTheme(value) ? value : null
  } catch { return null }
}

export function readPreviewLocation(href: string) {
  const url = new URL(href)
  const requestedScreen = url.hash.slice(1) || defaultScreen
  const activeScreen = defaultScreen
  const scenario = url.searchParams.get('scenario') ?? 'default'
  const theme = url.searchParams.get('theme')
  const messages: string[] = []
  if (plannedScreens.has(requestedScreen)) {
    messages.push('この画面は未実装です。部品一覧を表示しています。')
  } else if (requestedScreen !== defaultScreen) {
    messages.push('画面の指定を確認できないため、部品一覧を表示しています。')
  }
  if (scenario !== 'default') messages.push('この画面では標準シナリオを表示します。')
  if (theme !== null && !isTheme(theme)) messages.push('テーマの指定が無効です。保存済みの設定、またはOS設定を使用します。')
  if (url.searchParams.has('channel')) messages.push('チャンネルの指定は部品一覧には適用されません。')
  return { theme: isTheme(theme) ? theme : null, requestedScreen, activeScreen, scenario, messages }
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

export function replacePreviewUrl(theme: ThemePreference, normalize = false) {
  const url = new URL(window.location.href)
  url.searchParams.set('theme', theme)
  if (normalize) {
    url.hash = 'components'
    url.searchParams.set('scenario', 'default')
    url.searchParams.delete('channel')
  }
  window.history.replaceState(null, '', url)
  window.dispatchEvent(new Event(locationEvent))
}

const darkQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null
export const readSystemDark = () => darkQuery?.matches ?? true
export function subscribeToSystemTheme(onChange: () => void) {
  darkQuery?.addEventListener('change', onChange)
  return () => darkQuery?.removeEventListener('change', onChange)
}
