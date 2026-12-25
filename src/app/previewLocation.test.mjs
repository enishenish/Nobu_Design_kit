import test from 'node:test'
import assert from 'node:assert/strict'
import { createPreviewUrl, readPreviewLocation } from './previewLocation.ts'

test('chat URLs resolve scenarios and channels while invalid values explain their fallback', () => {
  const valid = readPreviewLocation('http://localhost/?theme=light&scenario=send-error&channel=general#chat')
  assert.deepEqual(valid, {
    requestedScreen: 'chat',
    activeScreen: 'chat',
    scenario: 'send-error',
    channelId: 'general',
    theme: 'light',
    messages: [],
  })
  const invalid = readPreviewLocation('http://localhost/?theme=no&scenario=no&channel=no#chat')
  assert.equal(invalid.scenario, 'default')
  assert.equal(invalid.channelId, 'design')
  assert.equal(invalid.theme, null)
  assert.equal(invalid.messages.length, 3)
  const logsFallback = readPreviewLocation('http://localhost/#logs')
  assert.equal(logsFallback.requestedScreen, 'logs')
  assert.equal(logsFallback.activeScreen, 'components')
})

test('channel and theme changes preserve the scenario; reset preserves theme and scenario', () => {
  const start = 'http://localhost/?theme=light&scenario=send-error&channel=release#chat'
  const channel = createPreviewUrl(start, { type: 'channel', value: 'general' })
  assert.equal(readPreviewLocation(channel).scenario, 'send-error')
  const theme = createPreviewUrl(channel, { type: 'theme', value: 'dark' })
  assert.equal(readPreviewLocation(theme).channelId, 'general')
  const reset = readPreviewLocation(createPreviewUrl(theme, { type: 'reset', theme: 'dark' }))
  assert.equal(reset.scenario, 'send-error')
  assert.equal(reset.channelId, 'design')
  assert.equal(reset.theme, 'dark')
})

test('screen and scenario changes start at design; components remove channel', () => {
  const start = 'http://localhost/?theme=light&scenario=send-error&channel=release#chat'
  const scenario = readPreviewLocation(createPreviewUrl(start, { type: 'scenario', value: 'empty' }))
  assert.equal(scenario.channelId, 'design')
  assert.equal(scenario.scenario, 'empty')
  const components = new URL(createPreviewUrl(start, { type: 'screen', value: 'components' }))
  assert.equal(components.hash, '#components')
  assert.equal(components.searchParams.get('scenario'), 'default')
  assert.equal(components.searchParams.has('channel'), false)
})

test('theme change preserves raw invalid URL parameters while reset normalizes them', () => {
  const invalidChat = 'http://localhost/?theme=bad&scenario=bad&channel=bad#chat'
  const themed = createPreviewUrl(invalidChat, { type: 'theme', value: 'dark' })
  const themedUrl = new URL(themed)
  assert.equal(themedUrl.hash, '#chat')
  assert.equal(themedUrl.searchParams.get('theme'), 'dark')
  assert.equal(themedUrl.searchParams.get('scenario'), 'bad')
  assert.equal(themedUrl.searchParams.get('channel'), 'bad')
  assert.equal(readPreviewLocation(themed).messages.length, 2)

  const resetChat = createPreviewUrl(themed, { type: 'reset', theme: 'dark' })
  const resolvedReset = readPreviewLocation(resetChat)
  assert.equal(resolvedReset.activeScreen, 'chat')
  assert.equal(resolvedReset.scenario, 'default')
  assert.equal(resolvedReset.channelId, 'design')
  assert.equal(resolvedReset.theme, 'dark')
  assert.deepEqual(resolvedReset.messages, [])
})

test('reset from unimplemented or unknown hashes normalizes to components with no channel', () => {
  for (const rawUrl of [
    'http://localhost/?theme=bad&scenario=bad&channel=general#logs',
    'http://localhost/?scenario=send-error&channel=release#unknown',
  ]) {
    const resetHref = createPreviewUrl(rawUrl, { type: 'reset', theme: 'light' })
    const resetUrl = new URL(resetHref)
    assert.equal(resetUrl.hash, '#components')
    assert.equal(resetUrl.searchParams.get('scenario'), 'default')
    assert.equal(resetUrl.searchParams.get('theme'), 'light')
    assert.equal(resetUrl.searchParams.has('channel'), false)
    assert.deepEqual(readPreviewLocation(resetHref).messages, [])
  }
})

test('explicit channel change from invalid scenario normalizes scenario to default', () => {
  const invalidScenario = 'http://localhost/?theme=light&scenario=bad&channel=bad#chat'
  const nextHref = createPreviewUrl(invalidScenario, { type: 'channel', value: 'release' })
  const resolved = readPreviewLocation(nextHref)
  assert.equal(resolved.activeScreen, 'chat')
  assert.equal(resolved.scenario, 'default')
  assert.equal(resolved.channelId, 'release')
  assert.equal(resolved.theme, 'light')
  assert.deepEqual(resolved.messages, [])
})
