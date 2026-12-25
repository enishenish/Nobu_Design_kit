import test from 'node:test'
import assert from 'node:assert/strict'
import { createLogsDataset } from './logsFixtures.ts'
import {
  computeYAxisScale,
  countLogsByStatus,
  filterLogs,
  hasActiveLogFilter,
  layoutEndLabels,
  normalizeSearchQuery,
  summarizeSeries,
  toggleSeriesSelection,
} from './logsState.ts'
import { seriesIds } from './logsTypes.ts'

test('default dataset contains >= 12 logs across all statuses, required search keywords, and 3x12 series', () => {
  const dataset = createLogsDataset('default')
  assert.ok(dataset.logs.length >= 12)
  const counts = countLogsByStatus(dataset.logs)
  assert.ok(counts.success > 0)
  assert.ok(counts.warning > 0)
  assert.ok(counts.danger > 0)
  assert.equal(counts.all, dataset.logs.length)

  const combinedText = dataset.logs.map(entry => entry.message).join('\n').toLowerCase()
  assert.ok(combinedText.includes('接続'))
  assert.ok(combinedText.includes('送信'))
  assert.ok(combinedText.includes('timeout'))

  assert.equal(dataset.timestamps.length, 12)
  assert.equal(dataset.unit, '件')
  for (const id of seriesIds) {
    assert.equal(dataset.series[id].values.length, 12)
  }
})

test('createLogsDataset returns independent copies and handles empty and long-content scenarios', () => {
  const first = createLogsDataset('default')
  first.logs[0].message = 'mutated'
  first.series['series-a'].values[0] = 999
  const second = createLogsDataset('default')
  assert.notEqual(second.logs[0].message, 'mutated')
  assert.notEqual(second.series['series-a'].values[0], 999)

  const empty = createLogsDataset('empty')
  assert.equal(empty.logs.length, 0)
  assert.equal(empty.timestamps.length, 0)
  for (const id of seriesIds) {
    assert.equal(empty.series[id].values.length, 0)
  }

  const long = createLogsDataset('long-content')
  assert.ok(long.logs.length > second.logs.length)
  assert.ok(long.logs.some(entry => entry.id.length > 40))
  assert.ok(long.logs.some(entry => entry.message.includes('<script>')))
  assert.ok(long.series['series-a'].label.length > 20)
})

test('filterLogs trims query, ignores ASCII case, matches ID or message, and applies status with AND', () => {
  const { logs } = createLogsDataset('default')

  assert.equal(normalizeSearchQuery('  TIMEOUT  '), 'timeout')
  const timeoutAll = filterLogs(logs, { query: '  TIMEOUT  ', status: 'all' })
  assert.equal(timeoutAll.length, 3)

  const timeoutDanger = filterLogs(logs, { query: 'timeout', status: 'danger' })
  assert.equal(timeoutDanger.length, 2)
  assert.ok(timeoutDanger.every(entry => entry.status === 'danger'))

  const byId = filterLogs(logs, { query: 'log-20260901-003', status: 'warning' })
  assert.equal(byId.length, 1)
  assert.equal(byId[0].id, 'LOG-20260901-003')

  const none = filterLogs(logs, { query: 'not-found-keyword', status: 'all' })
  assert.equal(none.length, 0)
})

test('hasActiveLogFilter detects query or non-all status', () => {
  assert.equal(hasActiveLogFilter({ query: '', status: 'all' }), false)
  assert.equal(hasActiveLogFilter({ query: '   ', status: 'all' }), false)
  assert.equal(hasActiveLogFilter({ query: '接続', status: 'all' }), true)
  assert.equal(hasActiveLogFilter({ query: '', status: 'danger' }), true)
})

test('toggleSeriesSelection preserves canonical seriesIds order and allows deselecting all', () => {
  let selected = [...seriesIds]
  selected = toggleSeriesSelection(selected, 'series-a')
  assert.deepEqual(selected, ['series-b', 'series-c'])
  selected = toggleSeriesSelection(selected, 'series-b')
  assert.deepEqual(selected, ['series-c'])
  selected = toggleSeriesSelection(selected, 'series-c')
  assert.deepEqual(selected, [])
  selected = toggleSeriesSelection(selected, 'series-a')
  assert.deepEqual(selected, ['series-a'])
  selected = toggleSeriesSelection(selected, 'series-c')
  assert.deepEqual(selected, ['series-a', 'series-c'])
})

test('computeYAxisScale starts at 0 and handles empty, all-zero, and positive values', () => {
  assert.deepEqual(computeYAxisScale([]), { min: 0, max: 10, ticks: [0, 5, 10] })
  assert.deepEqual(computeYAxisScale([{ id: 'series-a', label: 'A', values: [0, 0, 0] }]), {
    min: 0,
    max: 10,
    ticks: [0, 5, 10],
  })

  const dataset = createLogsDataset('default')
  const scale = computeYAxisScale([dataset.series['series-a'], dataset.series['series-b']])
  assert.equal(scale.min, 0)
  assert.ok(scale.max >= 52)
  assert.equal(scale.ticks[0], 0)
  assert.equal(scale.ticks.at(-1), scale.max)
})

test('summarizeSeries computes latest, min, max, total and returns null for empty series', () => {
  const empty = createLogsDataset('empty')
  assert.equal(summarizeSeries(empty.series['series-a'], empty.timestamps), null)

  const dataset = createLogsDataset('default')
  const summary = summarizeSeries(dataset.series['series-a'], dataset.timestamps)
  assert.deepEqual(summary, {
    id: 'series-a',
    label: '系列A',
    latest: 46,
    latestTime: '20:00',
    min: 18,
    minTime: '09:00',
    max: 52,
    maxTime: '19:00',
    total: 432,
  })
})

test('layoutEndLabels separates overlapping label y positions within bounds', () => {
  const positioned = layoutEndLabels(
    [
      { id: 'series-a', y: 100 },
      { id: 'series-b', y: 102 },
      { id: 'series-c', y: 104 },
    ],
    18,
    20,
    240,
  )
  const ys = [positioned['series-a'], positioned['series-b'], positioned['series-c']]
  assert.ok(ys.every(y => typeof y === 'number'))
  assert.ok(ys[1] - ys[0] >= 18)
  assert.ok(ys[2] - ys[1] >= 18)
})
