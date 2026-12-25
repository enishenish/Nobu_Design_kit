import { createChatFixtures, createSentMessage } from './chatFixtures.ts'
import type {
  ChannelId,
  ChatChannelState,
  ChatEvent,
  ChatOperation,
  ChatScenario,
  ChatState,
} from './chatTypes.ts'

export function createChatState(
  scenario: ChatScenario,
  initialChannel: ChannelId,
  generation = Symbol('chat'),
): ChatState {
  const channels = createChatFixtures(scenario, generation)
  channels[initialChannel].unread = 0

  return { generation, channels, nextOperationSequence: 0, successCount: 0, lastResult: null }
}

function replaceChannel(state: ChatState, channelId: ChannelId, channel: ChatChannelState): ChatState {
  return { ...state, channels: { ...state.channels, [channelId]: channel } }
}

function matchesPending(state: ChatState, operation: ChatOperation): boolean {
  const send = state.channels[operation.channelId].send
  return send.status === 'pending'
    && state.generation === operation.generation
    && send.generation === operation.generation
    && send.channelId === operation.channelId
    && send.operationId === operation.operationId
    && send.attempt === operation.attempt
}

export function chatReducer(state: ChatState, event: ChatEvent): ChatState {
  if (event.type === 'sendSucceeded' || event.type === 'sendFailed') {
    if (!matchesPending(state, event.operation)) return state

    const channelId = event.operation.channelId
    const channel = state.channels[channelId]
    const send = channel.send
    if (send.status !== 'pending') return state

    const succeeded = event.type === 'sendSucceeded'
    const updated = replaceChannel(state, channelId, succeeded
      ? {
          ...channel,
          messages: [...channel.messages, createSentMessage(send, state.successCount)],
          draft: '',
          send: { status: 'idle' },
        }
      : { ...channel, send: { ...send, status: 'failed' } })

    return {
      ...updated,
      successCount: state.successCount + (succeeded ? 1 : 0),
      lastResult: {
        sequence: (state.lastResult?.sequence ?? 0) + 1,
        channelId,
        operationId: send.operationId,
        attempt: send.attempt,
        outcome: succeeded ? 'sent' : 'failed',
      },
    }
  }

  const channelId = event.channelId
  const channel = state.channels[channelId]

  switch (event.type) {
    case 'draftChanged':
      if (channel.send.status === 'pending' || channel.draft === event.value) return state
      return replaceChannel(state, channelId, { ...channel, draft: event.value, send: { status: 'idle' } })

    case 'channelOpened':
      if (channel.unread === 0) return state
      return replaceChannel(state, channelId, { ...channel, unread: 0 })

    case 'sendRequested': {
      if (channel.send.status !== 'idle' || channel.draft.trim() === '') return state
      const nextOperationSequence = state.nextOperationSequence + 1
      return {
        ...replaceChannel(state, channelId, {
          ...channel,
          send: {
            status: 'pending',
            operationId: `chat-operation-${String(nextOperationSequence)}`,
            channelId,
            body: channel.draft,
            attempt: 1,
            generation: state.generation,
          },
        }),
        nextOperationSequence,
      }
    }

    case 'retryRequested':
      if (channel.send.status !== 'failed') return state
      return replaceChannel(state, channelId, {
        ...channel,
        send: { ...channel.send, status: 'pending', attempt: channel.send.attempt + 1 },
      })
  }
}
