export const logsScenarios = ['default', 'empty', 'long-content'] as const
export const logStatuses = ['success', 'warning', 'danger'] as const
export const logStatusFilters = ['all', 'success', 'warning', 'danger'] as const
export const seriesIds = ['series-a', 'series-b', 'series-c'] as const
export const chartWindowPresets = [8, 12, 0] as const

export type LogsScenario = typeof logsScenarios[number]
export type LogStatus = typeof logStatuses[number]
export type LogStatusFilter = typeof logStatusFilters[number]
export type SeriesId = typeof seriesIds[number]
export type ChartWindowSize = typeof chartWindowPresets[number]

export type ChartWindowRange = {
  startIndex: number
  endIndex: number
  visibleCount: number
  maxStartIndex: number
}

export function isLogsScenario(value: string): value is LogsScenario {
  return logsScenarios.some(scenario => scenario === value)
}

export function isLogStatusFilter(value: string): value is LogStatusFilter {
  return logStatusFilters.some(filter => filter === value)
}

export type LogEntry = {
  id: string
  timestamp: string
  status: LogStatus
  message: string
}

export type SeriesMarker = 'circle' | 'square' | 'diamond'

export type SeriesDefinition = {
  id: SeriesId
  shortLabel: string
  tokenVar: '--chart-series-1' | '--chart-series-2' | '--chart-series-3'
  lineStyleLabel: string
  dashArray: string
  marker: SeriesMarker
  markerLabel: string
}

export type SeriesData = {
  id: SeriesId
  label: string
  values: number[]
}

export type LogsDataset = {
  logs: LogEntry[]
  timestamps: string[]
  dateLabel: string
  unit: string
  series: Record<SeriesId, SeriesData>
}

export type LogsFilterState = {
  query: string
  status: LogStatusFilter
}

export type YAxisScale = {
  min: 0
  max: number
  ticks: number[]
}

export type SeriesSummary = {
  id: SeriesId
  label: string
  latest: number
  latestTime: string
  min: number
  minTime: string
  max: number
  maxTime: string
  total: number
}
