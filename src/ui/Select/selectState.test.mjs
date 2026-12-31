import test from 'node:test'
import assert from 'node:assert/strict'
import {
  computeDropdownPlacement,
  findEdgeEnabledIndex,
  findNextEnabledIndex,
  findSelectedIndex,
  findTypeaheadIndex,
} from './selectState.ts'

const sampleOptions = [
  { value: 'dark', label: 'ダーク' },
  { value: 'light', label: 'ライト', disabled: true },
  { value: 'system', label: 'OSに合わせる' },
  { value: 'custom', label: 'Custom Theme' },
]

test('findSelectedIndex locates matching value or returns -1', () => {
  assert.equal(findSelectedIndex(sampleOptions, 'system'), 2)
  assert.equal(findSelectedIndex(sampleOptions, 'missing'), -1)
  assert.equal(findSelectedIndex([], 'dark'), -1)
})

test('findEdgeEnabledIndex and findNextEnabledIndex skip disabled options and clamp at boundaries', () => {
  assert.equal(findEdgeEnabledIndex(sampleOptions, 'first'), 0)
  assert.equal(findEdgeEnabledIndex(sampleOptions, 'last'), 3)
  assert.equal(findNextEnabledIndex(sampleOptions, 0, 1), 2)
  assert.equal(findNextEnabledIndex(sampleOptions, 2, -1), 0)
  assert.equal(findNextEnabledIndex(sampleOptions, 0, -1), 0)
  assert.equal(findNextEnabledIndex(sampleOptions, 3, 1), 3)
  assert.equal(findNextEnabledIndex(sampleOptions, -1, 1), 0)
  assert.equal(findNextEnabledIndex(sampleOptions, -1, -1), 3)

  const allDisabled = [{ value: 'a', label: 'A', disabled: true }]
  assert.equal(findEdgeEnabledIndex(allDisabled, 'first'), -1)
  assert.equal(findNextEnabledIndex(allDisabled, 0, 1), -1)
})

test('findTypeaheadIndex matches case-insensitive prefixes and wraps while skipping disabled options', () => {
  assert.equal(findTypeaheadIndex(sampleOptions, 'c', 0), 3)
  assert.equal(findTypeaheadIndex(sampleOptions, 'OS', 3), 2)
  assert.equal(findTypeaheadIndex(sampleOptions, 'ラ', 0), -1)
  assert.equal(findTypeaheadIndex(sampleOptions, '  ', 0), -1)
})

test('computeDropdownPlacement opens downward when room exists, flips upward near bottom, and clamps horizontally', () => {
  const normal = computeDropdownPlacement({
    triggerTop: 100,
    triggerBottom: 140,
    triggerLeft: 40,
    triggerWidth: 180,
    viewportWidth: 1280,
    viewportHeight: 800,
    optionCount: 4,
  })
  assert.equal(normal.placement, 'bottom')
  assert.equal(normal.top, 144)
  assert.equal(normal.left, 40)
  assert.equal(normal.width, 180)

  const nearBottom = computeDropdownPlacement({
    triggerTop: 720,
    triggerBottom: 760,
    triggerLeft: 1180,
    triggerWidth: 140,
    viewportWidth: 1280,
    viewportHeight: 800,
    optionCount: 5,
  })
  assert.equal(nearBottom.placement, 'top')
  assert.ok(nearBottom.top < 720)
  assert.equal(nearBottom.width, 160)
  assert.equal(nearBottom.left, 1112)

  const capped = computeDropdownPlacement({
    triggerTop: 40,
    triggerBottom: 80,
    triggerLeft: 20,
    triggerWidth: 200,
    viewportWidth: 1280,
    viewportHeight: 800,
    optionCount: 20,
    maxListHeight: 240,
  })
  assert.equal(capped.maxHeight, 240)
})
