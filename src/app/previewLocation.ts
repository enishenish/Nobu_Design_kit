import { isChannelId, isChatScenario } from '../features/chat/chatTypes.ts'
import type { ChannelId, ChatScenario } from '../features/chat/chatTypes.ts'

export type ThemePreference = 'dark' | 'light' | 'system'
export type PreviewScreen = 'components' | 'chat'
export type PreviewChange =
  | { type: 'theme'; value: ThemePreference }
  | { type: 'screen'; value: PreviewScreen }
  | { type: 'scenario'; value: ChatScenario }
  | { type: 'channel'; value: ChannelId }
  | { type: 'reset'; theme: ThemePreference }

export function isTheme(value: string | null): value is ThemePreference {
  return value === 'dark' || value === 'light' || value === 'system'
}

export function readPreviewLocation(href: string) {
  const url = new URL(href)
  const requestedScreen = url.hash.slice(1) || 'components'
  const rawScenario = url.searchParams.get('scenario') ?? 'default'
  const rawChannel = url.searchParams.get('channel') ?? 'design'
  const rawTheme = url.searchParams.get('theme')
  const activeScreen: PreviewScreen = requestedScreen === 'chat' ? 'chat' : 'components'
  const scenario: ChatScenario = activeScreen === 'chat' && isChatScenario(rawScenario) ? rawScenario : 'default'
  const channelId: ChannelId = isChannelId(rawChannel) ? rawChannel : 'design'
  const messages: string[] = []
  if (requestedScreen === 'logs' || requestedScreen === 'portfolio') {
    messages.push('この画面は未実装です。部品一覧を表示しています。')
  } else if (requestedScreen !== activeScreen) {
    messages.push('画面の指定を確認できないため、部品一覧を表示しています。')
  }
  if (rawScenario !== scenario) messages.push('この画面では標準シナリオを表示します。')
  if (rawTheme !== null && !isTheme(rawTheme)) {
    messages.push('テーマの指定が無効です。保存済みの設定、またはOS設定を使用します。')
  }
  if (activeScreen === 'components' && url.searchParams.has('channel')) {
    messages.push('チャンネルの指定は部品一覧には適用されません。')
  } else if (activeScreen === 'chat' && !isChannelId(rawChannel)) {
    messages.push('チャンネルの指定を確認できないため、designを表示しています。')
  }
  return {
    requestedScreen,
    activeScreen,
    scenario,
    channelId,
    theme: isTheme(rawTheme) ? rawTheme : null,
    messages,
  }
}

export function createPreviewUrl(href: string, change: PreviewChange) {
  const url = new URL(href)
  if (change.type === 'theme') {
    url.searchParams.set('theme', change.value)
    return url.href
  }
  const current = readPreviewLocation(href)
  const activeScreen = change.type === 'screen' ? change.value : current.activeScreen
  const scenario = activeScreen === 'components' || change.type === 'screen'
    ? 'default'
    : change.type === 'scenario' ? change.value : current.scenario
  const channel = change.type === 'channel' ? change.value : 'design'
  url.hash = activeScreen
  url.searchParams.set('scenario', scenario)
  if (activeScreen === 'chat') url.searchParams.set('channel', channel)
  else url.searchParams.delete('channel')
  if (change.type === 'reset') url.searchParams.set('theme', change.theme)
  return url.href
}
