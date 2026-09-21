import { useEffect, useLayoutEffect, useReducer, useRef } from 'react'
import { channelIds } from './chatTypes'
import type { ChannelId, ChatOperation, ChatScenario } from './chatTypes'
import { chatReducer, createChatState } from './chatState'
import { mockSend } from './mockSend'

export function useChat(scenario: ChatScenario, channelId: ChannelId) {
  const [state, dispatch] = useReducer(chatReducer, { scenario, channelId }, initial =>
    createChatState(initial.scenario, initial.channelId))
  const executions = useRef(new Map<ChannelId, { operation: ChatOperation; cancel: () => void }>())

  useLayoutEffect(() => {
    dispatch({ type: 'channelOpened', channelId })
  }, [channelId])

  useEffect(() => {
    const active = executions.current
    return () => {
      for (const execution of active.values()) execution.cancel()
      active.clear()
    }
  }, [])

  useEffect(() => {
    const active = executions.current
    for (const id of channelIds) {
      const send = state.channels[id].send
      const running = active.get(id)
      if (send.status === 'pending' && running?.operation.operationId === send.operationId
        && running.operation.attempt === send.attempt && running.operation.generation === send.generation) continue
      running?.cancel()
      active.delete(id)
      if (send.status !== 'pending') continue
      const cancel = mockSend({
        scenario,
        operation: send,
        onResult: event => {
          active.delete(id)
          dispatch(event)
        },
      })
      active.set(id, { operation: send, cancel })
    }
  }, [scenario, state.channels])

  return {
    state,
    changeDraft: (value: string) => dispatch({ type: 'draftChanged', channelId, value }),
    submit: () => dispatch({
      type: state.channels[channelId].send.status === 'failed' ? 'retryRequested' : 'sendRequested',
      channelId,
    }),
  }
}
