import assert from 'node:assert/strict'
import test from 'node:test'
import { chatReducer, createChatState } from './chatState.ts'
import { mockSend, mockSendDelayMs } from './mockSend.ts'

function createClock() {
  let now = 0
  const jobs = []
  return {
    jobs,
    scheduler: {
      schedule(callback, delayMs) {
        const job = { callback, due: now + delayMs, cancelled: false, delivered: false }
        jobs.push(job)
        return () => { job.cancelled = true }
      },
    },
    advance(milliseconds) {
      now += milliseconds
      for (const job of jobs) {
        if (!job.cancelled && !job.delivered && job.due <= now) {
          job.delivered = true
          job.callback()
        }
      }
    },
  }
}

function createOperation(attempt = 1, operationId = 'chat-operation-1') {
  return { channelId: 'design', operationId, body: '  本文\nMessage  ', attempt, generation: Symbol('test') }
}

test('normal scenarios wait exactly 600ms and deliver the original operation once', () => {
  for (const scenario of ['default', 'empty', 'long-content']) {
    const clock = createClock()
    const results = []
    const operation = createOperation()
    mockSend({ scenario, operation, onResult: event => results.push(event) }, clock.scheduler)
    assert.equal(mockSendDelayMs, 600)
    clock.advance(599)
    assert.deepEqual(results, [])
    clock.advance(1)
    assert.deepEqual(results, [{ type: 'sendSucceeded', operation }])
    assert.equal(results[0].operation, operation)
    clock.jobs[0].callback()
    clock.advance(600)
    assert.equal(results.length, 1)
  }
})

test('send-error fails each new operation first attempt and accepts retries', () => {
  const clock = createClock()
  const results = []
  for (const operationId of ['first-operation', 'second-operation']) {
    for (const attempt of [1, 2, 3]) {
      mockSend({
        scenario: 'send-error',
        operation: createOperation(attempt, operationId),
        onResult: event => results.push(event),
      }, clock.scheduler)
    }
  }
  clock.advance(600)
  assert.deepEqual(results.map(result => result.type), [
    'sendFailed', 'sendSucceeded', 'sendSucceeded',
    'sendFailed', 'sendSucceeded', 'sendSucceeded',
  ])
})

test('cancel stops delivery even when an already queued callback executes later', () => {
  const clock = createClock()
  const results = []
  const cancel = mockSend({
    scenario: 'default',
    operation: createOperation(),
    onResult: event => results.push(event),
  }, clock.scheduler)
  clock.advance(599)
  cancel()
  cancel()
  assert.equal(clock.jobs[0].cancelled, true)
  clock.advance(1)
  clock.jobs[0].callback()
  assert.deepEqual(results, [])
})

test('cleanup followed by setup permits the pending operation to complete once', () => {
  const clock = createClock()
  const results = []
  const options = {
    scenario: 'default',
    operation: createOperation(),
    onResult: event => results.push(event),
  }
  const cancelFirst = mockSend(options, clock.scheduler)
  cancelFirst()
  mockSend(options, clock.scheduler)
  clock.jobs[0].callback()
  clock.advance(600)
  assert.equal(results.length, 1)
  assert.equal(results[0].operation, options.operation)
})

test('cancelling one channel does not cancel another channel timer', () => {
  const clock = createClock()
  const results = []
  const cancel = mockSend({
    scenario: 'default',
    operation: createOperation(),
    onResult: event => results.push(event),
  }, clock.scheduler)
  const general = { ...createOperation(), channelId: 'general' }
  mockSend({ scenario: 'default', operation: general, onResult: event => results.push(event) }, clock.scheduler)
  cancel()
  clock.advance(600)
  assert.deepEqual(results, [{ type: 'sendSucceeded', operation: general }])
})

test('mock results drive failure, retry and edit as one complete reducer flow', () => {
  const clock = createClock()
  let state = createChatState('send-error', 'design')
  const runPending = () => {
    mockSend({
      scenario: 'send-error',
      operation: state.channels.design.send,
      onResult: event => { state = chatReducer(state, event) },
    }, clock.scheduler)
    clock.advance(600)
  }
  state = chatReducer(state, { type: 'retryRequested', channelId: 'design' })
  runPending()
  assert.equal(state.channels.design.messages.length, 3)
  state = chatReducer(state, { type: 'draftChanged', channelId: 'design', value: 'Second message' })
  state = chatReducer(state, { type: 'sendRequested', channelId: 'design' })
  runPending()
  assert.equal(state.channels.design.send.status, 'failed')
  state = chatReducer(state, { type: 'draftChanged', channelId: 'design', value: 'Edited message' })
  state = chatReducer(state, { type: 'sendRequested', channelId: 'design' })
  const editedOperation = state.channels.design.send
  runPending()
  assert.equal(state.channels.design.send.status, 'failed')
  state = chatReducer(state, { type: 'retryRequested', channelId: 'design' })
  assert.equal(state.channels.design.send.operationId, editedOperation.operationId)
  runPending()
  assert.equal(state.channels.design.messages.length, 4)
  assert.equal(state.channels.design.messages.at(-1).body, 'Edited message')
  assert.equal(state.channels.design.messages.at(-1).timestamp, '2026-09-01T10:31:00.000Z')
  assert.equal(state.successCount, 2)
  assert.equal(state.lastResult.sequence, 4)
})
