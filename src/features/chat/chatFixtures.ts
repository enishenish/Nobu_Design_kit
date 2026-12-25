import type {
  ChannelId,
  ChatChannelState,
  ChatMessage,
  ChatOperation,
  ChatScenario,
} from './chatTypes.ts'

const defaultMessages: Record<ChannelId, readonly ChatMessage[]> = {
  general: [
    { id: 'general-01', author: 'A', body: '共有事項はこちらにまとめます。', timestamp: '2026-09-01T10:20:00.000Z' },
    { id: 'general-02', author: 'B', body: '確認しました。', timestamp: '2026-09-01T10:22:00.000Z' },
  ],
  design: [
    { id: 'design-01', author: 'A', body: '配色の役割を揃えました。', timestamp: '2026-09-01T10:24:00.000Z' },
    { id: 'design-02', author: 'B', body: '余白と輪郭を確認します。', timestamp: '2026-09-01T10:26:00.000Z' },
  ],
  release: [
    { id: 'release-01', author: 'A', body: '次の確認項目を整理しています。', timestamp: '2026-09-01T10:28:00.000Z' },
  ],
}

const japaneseSample = 'これは表示確認用の長い文章です。句読点と改行を含む本文が、狭い画面でも操作を押し出さずに読めることを確認します。'
const englishSample = 'This sample checks readable wrapping, timestamps, and controls in a narrow layout.'
const longBodies = [
  Array.from({ length: 4 }, () => japaneseSample.repeat(2)).join('\n'),
  Array.from({ length: 6 }, () => englishSample).join(' '),
  'DK_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  '日本語 / English / 1234567890 / () [] <> & / 🙂',
  "<script>alert('sample')</script>",
]

const initialFailedBody = 'この内容を再送します。改行も保持してください。\nSecond line stays intact.'
const initialUnread: Record<ChannelId, number> = { general: 2, design: 0, release: 1 }
const firstSuccessfulTimestamp = Date.UTC(2026, 8, 1, 10, 30)

function createChannel(channelId: ChannelId, scenario: ChatScenario): ChatChannelState {
  return {
    messages: scenario === 'empty' ? [] : defaultMessages[channelId].map(message => ({ ...message })),
    draft: '',
    unread: scenario === 'empty' ? 0 : initialUnread[channelId],
    send: { status: 'idle' },
  }
}

export function createChatFixtures(scenario: ChatScenario, generation: symbol): Record<ChannelId, ChatChannelState> {
  const channels = {
    general: createChannel('general', scenario),
    design: createChannel('design', scenario),
    release: createChannel('release', scenario),
  }

  if (scenario === 'send-error') {
    channels.design.draft = initialFailedBody
    channels.design.send = {
      status: 'failed',
      operationId: 'chat-initial-design-failure',
      channelId: 'design',
      body: initialFailedBody,
      attempt: 1,
      generation,
    }
  }

  if (scenario === 'long-content') {
    channels.design.messages.push(...longBodies.map((body, index) => ({
      id: `design-long-${String(index + 1)}`,
      author: index % 2 === 0 ? 'A' : 'B',
      body,
      timestamp: new Date(Date.UTC(2026, 8, 1, 10, 27, index)).toISOString(),
    })))
  }

  return channels
}

export function createSentMessage(operation: ChatOperation, previousSuccessCount: number): ChatMessage {
  return {
    id: `chat-message-${operation.operationId}`,
    author: 'あなた（サンプル）',
    body: operation.body,
    timestamp: new Date(firstSuccessfulTimestamp + previousSuccessCount * 60_000).toISOString(),
  }
}
