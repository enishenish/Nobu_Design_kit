import { seriesIds } from './logsTypes.ts'
import type {
  ChartWindowRange,
  ChartWindowSize,
  LogEntry,
  LogStatusFilter,
  LogsFilterState,
  SeriesData,
  SeriesId,
  SeriesSummary,
  YAxisScale,
} from './logsTypes.ts'

export function normalizeSearchQuery(query: string): string {
  return query.trim().toLowerCase()
}

export function hasActiveLogFilter(filter: LogsFilterState): boolean {
  return normalizeSearchQuery(filter.query).length > 0 || filter.status !== 'all'
}

export function filterLogs(logs: readonly LogEntry[], filter: LogsFilterState): LogEntry[] {
  const normalizedQuery = normalizeSearchQuery(filter.query)
  return logs.filter(entry => {
    if (filter.status !== 'all' && entry.status !== filter.status) {
      return false
    }
    if (!normalizedQuery) {
      return true
    }
    return (
      entry.id.toLowerCase().includes(normalizedQuery)
      || entry.message.toLowerCase().includes(normalizedQuery)
    )
  })
}

export function countLogsByStatus(logs: readonly LogEntry[]): Record<LogStatusFilter, number> {
  const counts: Record<LogStatusFilter, number> = {
    all: logs.length,
    success: 0,
    warning: 0,
    danger: 0,
  }
  for (const entry of logs) {
    counts[entry.status] += 1
  }
  return counts
}

export function toggleSeriesSelection(selected: readonly SeriesId[], target: SeriesId): SeriesId[] {
  const next = new Set(selected)
  if (next.has(target)) {
    next.delete(target)
  } else {
    next.add(target)
  }
  return seriesIds.filter(id => next.has(id))
}

function niceStep(rawStep: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const residual = rawStep / magnitude
  if (residual <= 1) return magnitude
  if (residual <= 2) return 2 * magnitude
  if (residual <= 5) return 5 * magnitude
  return 10 * magnitude
}

export function computeYAxisScale(seriesList: readonly SeriesData[]): YAxisScale {
  let maxVal = 0
  for (const series of seriesList) {
    for (const value of series.values) {
      if (value > maxVal) maxVal = value
    }
  }
  if (maxVal <= 0) {
    return { min: 0, max: 10, ticks: [0, 5, 10] }
  }
  const step = niceStep(maxVal / 4)
  const max = Math.ceil(maxVal / step) * step
  const ticks: number[] = []
  for (let tick = 0; tick <= max; tick += step) {
    ticks.push(tick)
  }
  return { min: 0, max, ticks }
}

export function summarizeSeries(series: SeriesData, timestamps: readonly string[]): SeriesSummary | null {
  if (series.values.length === 0 || timestamps.length === 0) {
    return null
  }
  const count = Math.min(series.values.length, timestamps.length)
  let min = series.values[0]
  let max = series.values[0]
  let minTime = timestamps[0]
  let maxTime = timestamps[0]
  let total = 0

  for (let index = 0; index < count; index += 1) {
    const value = series.values[index]
    const time = timestamps[index]
    total += value
    if (value < min) {
      min = value
      minTime = time
    }
    if (value > max) {
      max = value
      maxTime = time
    }
  }

  return {
    id: series.id,
    label: series.label,
    latest: series.values[count - 1],
    latestTime: timestamps[count - 1],
    min,
    minTime,
    max,
    maxTime,
    total,
  }
}

export function layoutEndLabels(
  items: readonly { id: SeriesId; y: number }[],
  minGap: number,
  minY: number,
  maxY: number,
): Partial<Record<SeriesId, number>> {
  if (items.length === 0) return {}
  const sorted = [...items].sort((a, b) => a.y - b.y)
  const placed: { id: SeriesId; y: number }[] = []

  for (const item of sorted) {
    const clamped = Math.max(minY, Math.min(maxY, item.y))
    const prev = placed.at(-1)
    const nextY = prev ? Math.max(clamped, prev.y + minGap) : clamped
    placed.push({ id: item.id, y: nextY })
  }

  const last = placed.at(-1)
  if (last && last.y > maxY) {
    last.y = maxY
    for (let index = placed.length - 2; index >= 0; index -= 1) {
      placed[index].y = Math.min(placed[index].y, placed[index + 1].y - minGap)
    }
  }

  const result: Partial<Record<SeriesId, number>> = {}
  for (const item of placed) {
    result[item.id] = Math.max(minY, Math.min(maxY, item.y))
  }
  return result
}

export function computeChartWindow(
  totalPoints: number,
  windowSize: ChartWindowSize,
  requestedStart: number,
): ChartWindowRange {
  if (totalPoints <= 0) {
    return { startIndex: 0, endIndex: 0, visibleCount: 0, maxStartIndex: 0 }
  }
  const visibleCount = windowSize === 0 ? totalPoints : Math.min(totalPoints, windowSize)
  const maxStartIndex = Math.max(0, totalPoints - visibleCount)
  const startIndex = Math.max(0, Math.min(maxStartIndex, Math.trunc(requestedStart)))
  return {
    startIndex,
    endIndex: startIndex + visibleCount,
    visibleCount,
    maxStartIndex,
  }
}

export function sliceSeriesWindow(
  seriesList: readonly SeriesData[],
  timestamps: readonly string[],
  range: ChartWindowRange,
): { timestamps: string[]; seriesList: SeriesData[] } {
  return {
    timestamps: timestamps.slice(range.startIndex, range.endIndex),
    seriesList: seriesList.map(item => ({
      ...item,
      values: item.values.slice(range.startIndex, range.endIndex),
    })),
  }
}

export function buildWindowTickLabels(
  timestamps: readonly string[],
  maxStartIndex: number,
  tickCount = 5,
): string[] {
  if (timestamps.length === 0 || maxStartIndex <= 0 || tickCount <= 0) {
    return []
  }
  const count = Math.min(tickCount, maxStartIndex + 1)
  if (count <= 1) {
    return [timestamps[0]]
  }
  const labels: string[] = []
  for (let index = 0; index < count; index += 1) {
    const pos = Math.round((index / (count - 1)) * maxStartIndex)
    labels.push(timestamps[pos] ?? '')
  }
  return labels
}
