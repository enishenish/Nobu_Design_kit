import assert from 'node:assert/strict'
import test from 'node:test'
import { chatReducer, createChatState } from './chatState.ts'
import { channelIds, chatScenarios } from './chatTypes.ts'

function draft(state, channelId, value) {
  return chatReducer(state, { type: 'draftChanged', channelId, value })
}

function send(state, channelId, value) {
  return chatReducer(draft(state, channelId, value), { type: 'sendRequested', channelId })
}

function finish(state, operation, type = 'sendSucceeded') {
  return chatReducer(state, { type, operation })
}

test('each initialization creates independent deterministic fixtures and marks only its initial channel read', () => {
  const generation = Symbol('test')
  for (const scenario of chatScenarios) {
    const first = createChatState(scenario, 'design', generation)
    const second = createChatState(scenario, 'design', generation)
    assert.deepEqual(first, second)
    for (const channelId of channelIds) {
      assert.notEqual(first.channels[channelId], second.channels[channelId])
      assert.notEqual(first.channels[channelId].messages, second.channels[channelId].messages)
      first.channels[channelId].messages.forEach((message, index) => {
        assert.notEqual(message, second.channels[channelId].messages[index])
      })
    }
  }

  const initial = createChatState('default', 'design')
  assert.deepEqual(channelIds.map(id => initial.channels[id].messages.length), [2, 2, 1])
  assert.deepEqual(channelIds.map(id => initial.channels[id].unread), [2, 0, 1])
  assert.equal(createChatState('default', 'general').channels.general.unread, 0)
  assert.equal(createChatState('default', 'release').channels.release.unread, 0)
  assert.notEqual(initial.generation, createChatState('default', 'design').generation)
})

test('empty accepts a first message while all initial conversations and unread counts are empty', () => {
  let state = createChatState('empty', 'design')
  for (const channel of Object.values(state.channels)) {
    assert.deepEqual(channel.messages, [])
    assert.equal(channel.unread, 0)
    assert.equal(channel.draft, '')
  }
  state = send(state, 'design', '最初のメッセージ')
  state = finish(state, state.channels.design.send)
  assert.equal(state.channels.design.messages.length, 1)
  assert.equal(state.channels.design.messages[0].body, '最初のメッセージ')
})

test('long content retains all five wrapping and text safety samples', () => {
  const state = createChatState('long-content', 'design')
  const messages = state.channels.design.messages
  assert.equal(messages.length, 7)
  assert.equal(messages[2].body.split('\n').length, 4)
  assert.equal(messages[2].body.match(/これは表示確認用の長い文章です。/g).length, 8)
  assert.equal(messages[3].body.match(/This sample checks/g).length, 6)
  assert.equal(messages[4].body, 'DK_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789')
  assert.equal(messages[5].body, '日本語 / English / 1234567890 / () [] <> & / 🙂')
  assert.equal(messages[6].body, "<script>alert('sample')</script>")
  assert.equal(messages[2].timestamp, '2026-09-01T10:27:00.000Z')
  assert.equal(messages[6].timestamp, '2026-09-01T10:27:04.000Z')
})

test('whitespace cannot start a send and valid body snapshots retain whitespace, newlines and HTML text', () => {
  const initial = createChatState('default', 'design')
  for (const value of ['', '  \t\n', '\u3000']) {
    const state = draft(initial, 'design', value)
    assert.equal(chatReducer(state, { type: 'sendRequested', channelId: 'design' }), state)
    assert.equal(state.nextOperationSequence, 0)
  }

  const body = "  日本語\nEnglish\n<script>alert('sample')</script>  "
  const pending = send(initial, 'design', body)
  assert.equal(pending.channels.design.send.body, body)
  assert.equal(draft(pending, 'design', 'Changed while pending'), pending)
  const completed = finish(pending, pending.channels.design.send)
  assert.equal(completed.channels.design.messages.at(-1).body, body)
  assert.equal(completed.channels.design.draft, '')
  assert.deepEqual(completed.channels.design.send, { status: 'idle' })
  assert.equal(initial.channels.design.messages.length, 2)
  assert.equal(initial.channels.design.draft, '')
})

test('repeated requests and repeated completions append exactly once and advance counters once', () => {
  const pending = send(createChatState('default', 'design'), 'design', 'One operation')
  const operation = pending.channels.design.send
  assert.equal(chatReducer(pending, { type: 'sendRequested', channelId: 'design' }), pending)
  assert.equal(chatReducer(pending, { type: 'retryRequested', channelId: 'design' }), pending)
  const completed = finish(pending, operation)
  assert.equal(finish(completed, operation), completed)
  assert.equal(finish(completed, operation, 'sendFailed'), completed)
  assert.equal(chatReducer(completed, { type: 'retryRequested', channelId: 'design' }), completed)
  assert.equal(completed.channels.design.messages.length, 3)
  assert.equal(completed.successCount, 1)
  assert.equal(completed.nextOperationSequence, 1)
  assert.equal(completed.lastResult.sequence, 1)
  assert.equal(completed.channels.design.messages.at(-1).timestamp, '2026-09-01T10:30:00.000Z')
})

test('initial failure retries the same operation and body without adding the failed body to history', () => {
  const initial = createChatState('send-error', 'design')
  const failed = initial.channels.design.send
  assert.equal(failed.status, 'failed')
  assert.equal(failed.attempt, 1)
  assert.equal(failed.body, 'この内容を再送します。改行も保持してください。\nSecond line stays intact.')
  assert.equal(initial.channels.design.messages.length, 2)
  assert.equal(initial.channels.design.draft, failed.body)
  assert.equal(initial.lastResult, null)
  assert.equal(chatReducer(initial, { type: 'sendRequested', channelId: 'design' }), initial)
  const retrying = chatReducer(initial, { type: 'retryRequested', channelId: 'design' })
  const retry = retrying.channels.design.send
  assert.equal(retry.operationId, failed.operationId)
  assert.equal(retry.body, failed.body)
  assert.equal(retry.attempt, 2)
  assert.equal(retrying.nextOperationSequence, 0)
  const completed = finish(retrying, retry)
  assert.equal(completed.channels.design.messages.length, 3)
  assert.equal(completed.channels.design.messages.at(-1).body, failed.body)
})

test('editing a failure clears its retry and creates a new operation that can fail and retry independently', () => {
  const initial = createChatState('send-error', 'design')
  const old = initial.channels.design.send
  assert.equal(draft(initial, 'design', old.body), initial)
  const edited = draft(initial, 'design', '  編集後\nNew content  ')
  assert.equal(edited.channels.design.send.status, 'idle')
  assert.equal(chatReducer(edited, { type: 'retryRequested', channelId: 'design' }), edited)
  let state = chatReducer(edited, { type: 'sendRequested', channelId: 'design' })
  const operation = state.channels.design.send
  assert.notEqual(operation.operationId, old.operationId)
  assert.equal(operation.attempt, 1)
  assert.equal(finish(state, old), state)
  state = finish(state, operation, 'sendFailed')
  assert.equal(state.channels.design.messages.length, 2)
  assert.equal(state.channels.design.draft, operation.body)
  assert.equal(state.successCount, 0)
  assert.equal(state.lastResult.outcome, 'failed')
  state = chatReducer(state, { type: 'retryRequested', channelId: 'design' })
  const retry = state.channels.design.send
  assert.equal(retry.operationId, operation.operationId)
  assert.equal(retry.attempt, 2)
  assert.equal(finish(state, operation), state)
  assert.equal(finish(state, operation, 'sendFailed'), state)
  state = finish(state, retry)
  assert.equal(state.channels.design.messages.at(-1).body, '  編集後\nNew content  ')
  assert.equal(state.lastResult.sequence, 2)
  assert.equal(state.lastResult.outcome, 'sent')
})

test('independent channels complete in either order and preserve unrelated drafts and unread counts', () => {
  let state = createChatState('default', 'design')
  state = draft(state, 'release', 'Unsent release draft')
  state = send(state, 'design', 'Design message')
  const designOperation = state.channels.design.send
  state = send(state, 'general', 'General message')
  const generalOperation = state.channels.general.send
  assert.notEqual(generalOperation.operationId, designOperation.operationId)
  const release = state.channels.release
  state = finish(state, generalOperation)
  assert.equal(state.channels.design.send.status, 'pending')
  assert.equal(state.channels.general.messages.at(-1).body, 'General message')
  assert.equal(state.channels.general.messages.at(-1).timestamp, '2026-09-01T10:30:00.000Z')
  assert.equal(state.channels.general.unread, 2)
  state = chatReducer(state, { type: 'channelOpened', channelId: 'general' })
  assert.equal(state.channels.general.unread, 0)
  state = finish(state, designOperation)
  assert.equal(state.channels.design.messages.at(-1).body, 'Design message')
  assert.equal(state.channels.design.messages.at(-1).timestamp, '2026-09-01T10:31:00.000Z')
  assert.equal(state.channels.design.unread, 0)
  assert.equal(state.channels.release, release)
  assert.equal(state.channels.release.draft, 'Unsent release draft')
  assert.equal(state.channels.release.unread, 1)
  assert.equal(state.successCount, 2)
  assert.equal(state.lastResult.sequence, 2)
})

test('opening a channel changes only unread while draft and pending operation remain intact', () => {
  const pending = send(createChatState('default', 'design'), 'general', 'Pending general')
  const opened = chatReducer(pending, { type: 'channelOpened', channelId: 'general' })
  assert.equal(opened.channels.general.unread, 0)
  assert.equal(opened.channels.general.send, pending.channels.general.send)
  assert.equal(opened.channels.general.draft, 'Pending general')
  assert.equal(opened.channels.design, pending.channels.design)
  assert.equal(chatReducer(opened, { type: 'channelOpened', channelId: 'general' }), opened)
})

test('completion requires the current generation, channel, operation and attempt', () => {
  const old = send(createChatState('default', 'design'), 'design', 'Old generation')
  const pending = send(createChatState('default', 'design'), 'design', 'New generation')
  const oldOperation = old.channels.design.send
  const operation = pending.channels.design.send
  assert.equal(oldOperation.operationId, operation.operationId)
  for (const stale of [
    oldOperation,
    { ...operation, channelId: 'general' },
    { ...operation, operationId: 'different-operation' },
    { ...operation, attempt: operation.attempt + 1 },
  ]) {
    assert.equal(finish(pending, stale), pending)
    assert.equal(finish(pending, stale, 'sendFailed'), pending)
  }
  assert.equal(finish(pending, operation).channels.design.messages.at(-1).body, 'New generation')
})

test('completion appends the accepted snapshot even if the result payload body is different', () => {
  const pending = send(createChatState('default', 'design'), 'design', 'Accepted body')
  const completed = finish(pending, { ...pending.channels.design.send, body: 'Changed callback body' })
  assert.equal(completed.channels.design.messages.at(-1).body, 'Accepted body')
})
