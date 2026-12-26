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
  const unknownFallback = readPreviewLocation('http://localhost/#unknown')
  assert.equal(unknownFallback.requestedScreen, 'unknown')
  assert.equal(unknownFallback.activeScreen, 'components')
  assert.equal(unknownFallback.messages.length, 1)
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
    'http://localhost/?theme=bad&scenario=bad&channel=general#legacy',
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

test('logs URLs resolve supported scenarios, warn on send-error or channel, and strip channel on reset', () => {
  const validLogs = readPreviewLocation('http://localhost/?theme=dark&scenario=long-content#logs')
  assert.equal(validLogs.requestedScreen, 'logs')
  assert.equal(validLogs.activeScreen, 'logs')
  assert.equal(validLogs.scenario, 'long-content')
  assert.equal(validLogs.theme, 'dark')
  assert.deepEqual(validLogs.messages, [])

  const invalidLogs = readPreviewLocation('http://localhost/?theme=light&scenario=send-error&channel=general#logs')
  assert.equal(invalidLogs.activeScreen, 'logs')
  assert.equal(invalidLogs.scenario, 'default')
  assert.equal(invalidLogs.messages.length, 2)

  const themedLogs = createPreviewUrl('http://localhost/?theme=light&scenario=send-error&channel=general#logs', {
    type: 'theme',
    value: 'dark',
  })
  const themedLogsUrl = new URL(themedLogs)
  assert.equal(themedLogsUrl.searchParams.get('scenario'), 'send-error')
  assert.equal(themedLogsUrl.searchParams.get('channel'), 'general')

  const resetLogs = createPreviewUrl(themedLogs, { type: 'reset', theme: 'dark' })
  const resetLogsUrl = new URL(resetLogs)
  assert.equal(resetLogsUrl.hash, '#logs')
  assert.equal(resetLogsUrl.searchParams.get('scenario'), 'default')
  assert.equal(resetLogsUrl.searchParams.has('channel'), false)
  assert.deepEqual(readPreviewLocation(resetLogs).messages, [])

  const switchToLogs = new URL(
    createPreviewUrl('http://localhost/?theme=light&scenario=send-error&channel=release#chat', {
      type: 'screen',
      value: 'logs',
    }),
  )
  assert.equal(switchToLogs.hash, '#logs')
  assert.equal(switchToLogs.searchParams.get('scenario'), 'default')
  assert.equal(switchToLogs.searchParams.has('channel'), false)
})

test('portfolio URLs resolve supported scenarios, warn on send-error or channel, and strip channel on reset', () => {
  const validPortfolio = readPreviewLocation('http://localhost/?theme=dark&scenario=empty#portfolio')
  assert.equal(validPortfolio.requestedScreen, 'portfolio')
  assert.equal(validPortfolio.activeScreen, 'portfolio')
  assert.equal(validPortfolio.scenario, 'empty')
  assert.equal(validPortfolio.theme, 'dark')
  assert.deepEqual(validPortfolio.messages, [])

  const invalidPortfolio = readPreviewLocation('http://localhost/?theme=light&scenario=send-error&channel=general#portfolio')
  assert.equal(invalidPortfolio.activeScreen, 'portfolio')
  assert.equal(invalidPortfolio.scenario, 'default')
  assert.equal(invalidPortfolio.messages.length, 2)

  const resetPortfolio = createPreviewUrl(
    'http://localhost/?theme=light&scenario=send-error&channel=general#portfolio',
    { type: 'reset', theme: 'light' },
  )
  const resetUrl = new URL(resetPortfolio)
  assert.equal(resetUrl.hash, '#portfolio')
  assert.equal(resetUrl.searchParams.get('scenario'), 'default')
  assert.equal(resetUrl.searchParams.has('channel'), false)
  assert.deepEqual(readPreviewLocation(resetPortfolio).messages, [])
})
