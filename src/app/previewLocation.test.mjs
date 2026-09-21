import test from 'node:test'
import assert from 'node:assert/strict'
import { createPreviewUrl, readPreviewLocation } from './previewLocation.ts'

test('chat URLs resolve scenarios and channels while invalid values explain their fallback', () => {
  const valid = readPreviewLocation('http://localhost/?theme=light&scenario=send-error&channel=general#chat')
  assert.deepEqual(valid, { screen: 'chat', scenario: 'send-error', channelId: 'general', theme: 'light', messages: [] })
  const invalid = readPreviewLocation('http://localhost/?theme=no&scenario=no&channel=no#chat')
  assert.equal(invalid.scenario, 'default')
  assert.equal(invalid.channelId, 'design')
  assert.equal(invalid.theme, null)
  assert.equal(invalid.messages.length, 3)
  assert.equal(readPreviewLocation('http://localhost/#logs').screen, 'components')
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
