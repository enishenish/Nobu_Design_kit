import type { ChatCompletionEvent, ChatOperation, ChatScenario } from './chatTypes.ts'

export const mockSendDelayMs = 600

export type MockSendScheduler = {
  schedule: (callback: () => void, delayMs: number) => () => void
}

const timerScheduler: MockSendScheduler = {
  schedule(callback, delayMs) {
    const timer = setTimeout(callback, delayMs)
    return () => clearTimeout(timer)
  },
}

type MockSendOptions = {
  scenario: ChatScenario
  operation: ChatOperation
  onResult: (event: ChatCompletionEvent) => void
}

export function mockSend(
  { scenario, operation, onResult }: MockSendOptions,
  scheduler: MockSendScheduler = timerScheduler,
): () => void {
  let active = true
  const cancelTimer = scheduler.schedule(() => {
    if (!active) return
    active = false
    onResult({
      type: scenario === 'send-error' && operation.attempt === 1 ? 'sendFailed' : 'sendSucceeded',
      operation,
    })
  }, mockSendDelayMs)

  return () => {
    active = false
    cancelTimer()
  }
}
