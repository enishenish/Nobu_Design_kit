export const channelIds = ['general', 'design', 'release'] as const
export const chatScenarios = ['default', 'empty', 'send-error', 'long-content'] as const

export type ChannelId = typeof channelIds[number]
export type ChatScenario = typeof chatScenarios[number]

export function isChannelId(value: string): value is ChannelId {
  return channelIds.some(channelId => channelId === value)
}

export function isChatScenario(value: string): value is ChatScenario {
  return chatScenarios.some(scenario => scenario === value)
}

export type ChatMessage = {
  id: string
  author: string
  body: string
  timestamp: string
}

export type ChatOperation = {
  operationId: string
  channelId: ChannelId
  body: string
  attempt: number
  generation: symbol
}

export function isSameChatOperation(a: ChatOperation, b: ChatOperation): boolean {
  return a.generation === b.generation
    && a.channelId === b.channelId
    && a.operationId === b.operationId
    && a.attempt === b.attempt
}

export type ChatSendState =
  | { status: 'idle' }
  | ({ status: 'pending' } & ChatOperation)
  | ({ status: 'failed' } & ChatOperation)

export type ChatChannelState = {
  messages: ChatMessage[]
  draft: string
  unread: number
  send: ChatSendState
}

export type ChatResult = {
  sequence: number
  channelId: ChannelId
  operationId: string
  attempt: number
  outcome: 'sent' | 'failed'
}

export type ChatState = {
  generation: symbol
  channels: Record<ChannelId, ChatChannelState>
  nextOperationSequence: number
  successCount: number
  lastResult: ChatResult | null
}

export type ChatCompletionEvent =
  | { type: 'sendSucceeded'; operation: ChatOperation }
  | { type: 'sendFailed'; operation: ChatOperation }

export type ChatEvent =
  | { type: 'draftChanged'; channelId: ChannelId; value: string }
  | { type: 'sendRequested'; channelId: ChannelId }
  | { type: 'retryRequested'; channelId: ChannelId }
  | { type: 'channelOpened'; channelId: ChannelId }
  | ChatCompletionEvent
