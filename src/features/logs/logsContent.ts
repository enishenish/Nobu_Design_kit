import type { LogStatusFilter, LogsScenario, SeriesDefinition, SeriesId } from './logsTypes'

export const logsScenarioLabels: Record<LogsScenario, string> = {
  default: '標準',
  empty: 'データなし',
  'long-content': '長文',
}

export const logStatusLabels: Record<LogStatusFilter, string> = {
  all: 'すべて',
  success: '正常',
  warning: '注意',
  danger: 'エラー',
}

// Keep series ID to color, stroke pattern, and marker mapping fixed regardless of filter selection.
export const seriesDefinitions: Record<SeriesId, SeriesDefinition> = {
  'series-a': {
    id: 'series-a',
    shortLabel: '系列A',
    tokenVar: '--chart-series-1',
    lineStyleLabel: '実線',
    dashArray: '',
    marker: 'circle',
    markerLabel: '丸',
  },
  'series-b': {
    id: 'series-b',
    shortLabel: '系列B',
    tokenVar: '--chart-series-2',
    lineStyleLabel: '破線',
    dashArray: '8 4',
    marker: 'square',
    markerLabel: '四角',
  },
  'series-c': {
    id: 'series-c',
    shortLabel: '系列C',
    tokenVar: '--chart-series-3',
    lineStyleLabel: '点線',
    dashArray: '2 4',
    marker: 'diamond',
    markerLabel: 'ひし形',
  },
}

export const chartIndependenceNote =
  'ログ一覧と時系列グラフは、表示確認用に独立して用意した固定サンプルデータです（実測の集計ではありません）。'
