import type { ChannelId, ChatScenario, ChatSendState } from './chatTypes'

export const channelDescriptions: Record<ChannelId, string> = {
  general: '共有と、日々のやりとり。',
  design: '配色、余白、使い心地を話そう。',
  release: '次の一歩を、揃えていく。',
}

export const scenarioLabels: Record<ChatScenario, string> = {
  default: '標準', empty: '会話なし', 'send-error': '送信失敗', 'long-content': '長文',
}

export const sendLabels: Record<ChatSendState['status'], string> = {
  idle: '送信', pending: '送信中…', failed: '再試行',
}

export const channelSendStatusLabels: Partial<Record<ChatSendState['status'], string>> = {
  pending: '送信中',
  failed: '送信失敗',
}

export const failureText = '送信できませんでした。本文は保持されています。再試行するか、内容を編集してください。'
export const keyboardHint = 'Enter / Shift+Enterで改行、Ctrl / Cmd+Enterで送信。'
