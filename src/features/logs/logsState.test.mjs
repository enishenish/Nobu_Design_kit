import test from 'node:test'
import assert from 'node:assert/strict'
import { createLogsDataset } from './logsFixtures.ts'
import {
  buildWindowTickLabels,
  computeChartWindow,
  computeYAxisScale,
  countLogsByStatus,
  filterLogs,
  hasActiveLogFilter,
  layoutEndLabels,
  normalizeSearchQuery,
  sliceSeriesWindow,
  summarizeSeries,
  toggleSeriesSelection,
} from './logsState.ts'
import { seriesIds } from './logsTypes.ts'

test('default dataset contains >= 36 logs across all statuses, required search keywords, and 3x36 series', () => {
  const dataset = createLogsDataset('default')
  assert.ok(dataset.logs.length >= 36)
  const counts = countLogsByStatus(dataset.logs)
  assert.ok(counts.success > 0)
  assert.ok(counts.warning > 0)
  assert.ok(counts.danger > 0)
  assert.equal(counts.all, dataset.logs.length)

  const combinedText = dataset.logs.map(entry => entry.message).join('\n').toLowerCase()
  assert.ok(combinedText.includes('接続'))
  assert.ok(combinedText.includes('送信'))
  assert.ok(combinedText.includes('timeout'))

  assert.equal(dataset.timestamps.length, 36)
  assert.equal(dataset.unit, '件')
  for (const id of seriesIds) {
    assert.equal(dataset.series[id].values.length, 36)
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
  assert.ok(scale.max >= 61)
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
    latest: 18,
    latestTime: '23:30',
    min: 12,
    minTime: '06:00',
    max: 61,
    maxTime: '19:00',
    total: 1300,
  })
})

test('computeChartWindow, sliceSeriesWindow, and buildWindowTickLabels clamp and slice cleanly', () => {
  assert.deepEqual(computeChartWindow(0, 12, 5), {
    startIndex: 0,
    endIndex: 0,
    visibleCount: 0,
    maxStartIndex: 0,
  })

  assert.deepEqual(computeChartWindow(36, 12, 99), {
    startIndex: 24,
    endIndex: 36,
    visibleCount: 12,
    maxStartIndex: 24,
  })

  assert.deepEqual(computeChartWindow(36, 0, 10), {
    startIndex: 0,
    endIndex: 36,
    visibleCount: 36,
    maxStartIndex: 0,
  })

  const dataset = createLogsDataset('default')
  const range = computeChartWindow(dataset.timestamps.length, 8, 4)
  const sliced = sliceSeriesWindow([dataset.series['series-a']], dataset.timestamps, range)
  assert.equal(sliced.timestamps.length, 8)
  assert.equal(sliced.timestamps[0], dataset.timestamps[4])
  assert.equal(sliced.timestamps[7], dataset.timestamps[11])
  assert.equal(sliced.seriesList[0].values.length, 8)

  const ticks = buildWindowTickLabels(dataset.timestamps, 24, 5)
  assert.equal(ticks.length, 5)
  assert.equal(ticks[0], dataset.timestamps[0])
  assert.equal(ticks[4], dataset.timestamps[24])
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

test('computeChartWindow and buildWindowTickLabels handle negative, fractional, oversized, and small-range edge cases', () => {
  assert.deepEqual(computeChartWindow(-3, 12, 0), {
    startIndex: 0,
    endIndex: 0,
    visibleCount: 0,
    maxStartIndex: 0,
  })

  assert.deepEqual(computeChartWindow(36, 12, -5), {
    startIndex: 0,
    endIndex: 12,
    visibleCount: 12,
    maxStartIndex: 24,
  })

  assert.deepEqual(computeChartWindow(36, 12, 4.9), {
    startIndex: 4,
    endIndex: 16,
    visibleCount: 12,
    maxStartIndex: 24,
  })

  assert.deepEqual(computeChartWindow(5, 12, 2), {
    startIndex: 0,
    endIndex: 5,
    visibleCount: 5,
    maxStartIndex: 0,
  })

  const { timestamps } = createLogsDataset('default')
  assert.deepEqual(buildWindowTickLabels([], 10, 5), [])
  assert.deepEqual(buildWindowTickLabels(timestamps, 0, 5), [])
  assert.deepEqual(buildWindowTickLabels(timestamps, 10, 0), [])
  assert.deepEqual(buildWindowTickLabels(timestamps, 10, 1), [timestamps[0]])
  assert.deepEqual(buildWindowTickLabels(['06:00', '06:30', '07:00', '07:30'], 2, 5), [
    '06:00',
    '06:30',
    '07:00',
  ])
})

test('summarizeSeries and layoutEndLabels handle mismatched lengths and bottom-boundary clamping', () => {
  const summary = summarizeSeries(
    { id: 'series-a', label: 'A', values: [10, 25, 15, 999] },
    ['06:00', '06:30', '07:00'],
  )
  assert.deepEqual(summary, {
    id: 'series-a',
    label: 'A',
    latest: 15,
    latestTime: '07:00',
    min: 10,
    minTime: '06:00',
    max: 25,
    maxTime: '06:30',
    total: 50,
  })

  assert.deepEqual(layoutEndLabels([], 18, 20, 240), {})

  const clamped = layoutEndLabels(
    [
      { id: 'series-a', y: 236 },
      { id: 'series-b', y: 238 },
      { id: 'series-c', y: 240 },
    ],
    18,
    20,
    240,
  )
  const ys = [clamped['series-a'], clamped['series-b'], clamped['series-c']]
  assert.ok(ys.every(y => typeof y === 'number' && y >= 20 && y <= 240))
  assert.ok(ys[1] - ys[0] >= 18)
  assert.ok(ys[2] - ys[1] >= 18)
  assert.equal(ys[2], 240)
})
