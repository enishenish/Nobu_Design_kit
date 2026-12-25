import type { LogEntry, LogsDataset, LogsScenario, SeriesData, SeriesId } from './logsTypes'

const defaultLogs: readonly LogEntry[] = [
  {
    id: 'LOG-20260901-001',
    timestamp: '2026-09-01 09:00 UTC',
    status: 'success',
    message: 'プライマリノードへの接続を確立しました（サンプル）。',
  },
  {
    id: 'LOG-20260901-002',
    timestamp: '2026-09-01 09:10 UTC',
    status: 'success',
    message: 'バッチ送信ジョブ #104 が正常終了しました。',
  },
  {
    id: 'LOG-20260901-003',
    timestamp: '2026-09-01 09:20 UTC',
    status: 'warning',
    message: '応答遅延のため再接続を待機しています（timeout 1200ms 閾値）。',
  },
  {
    id: 'LOG-20260901-004',
    timestamp: '2026-09-01 09:30 UTC',
    status: 'danger',
    message: '送信キューの配信に失敗しました: Request timeout after 3000ms。',
  },
  {
    id: 'LOG-20260901-005',
    timestamp: '2026-09-01 09:40 UTC',
    status: 'success',
    message: 'チャンネル設定の同期と送信検証が完了しました。',
  },
  {
    id: 'LOG-20260901-006',
    timestamp: '2026-09-01 09:50 UTC',
    status: 'warning',
    message: '接続プール使用率が 80% に達しました（注意水準）。',
  },
  {
    id: 'LOG-20260901-007',
    timestamp: '2026-09-01 10:00 UTC',
    status: 'danger',
    message: '外部ゲートウェイ接続が Timeout により中断されました。',
  },
  {
    id: 'LOG-20260901-008',
    timestamp: '2026-09-01 10:10 UTC',
    status: 'success',
    message: '待機していた送信メッセージの再試行に成功しました。',
  },
  {
    id: 'LOG-20260901-009',
    timestamp: '2026-09-01 10:20 UTC',
    status: 'warning',
    message: 'ローカル保存領域の空き容量を確認してください。',
  },
  {
    id: 'LOG-20260901-010',
    timestamp: '2026-09-01 10:30 UTC',
    status: 'success',
    message: 'ヘルスチェック応答を受信しました（200 OK）。',
  },
  {
    id: 'LOG-20260901-011',
    timestamp: '2026-09-01 10:40 UTC',
    status: 'danger',
    message: '認証トークン検証エラーのため送信を保留しました。',
  },
  {
    id: 'LOG-20260901-012',
    timestamp: '2026-09-01 10:50 UTC',
    status: 'success',
    message: '日次スナップショットの保存と接続確認を完了しました。',
  },
]

const longContentExtraLogs: readonly LogEntry[] = [
  {
    id: 'LOG-LONG-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
    timestamp: '2026-09-01 11:00 UTC',
    status: 'warning',
    message:
      'これは表示確認用の長いログ本文です。接続経路と送信状態の長文メッセージが、狭い画面幅でもページ全体の横スクロールを引き起こさずに折り返されることを確認します。',
  },
  {
    id: 'LOG-LONG-TIMEOUT-CHECK-000000000000000000000000000000000000000000000000000000',
    timestamp: '2026-09-01 11:10 UTC',
    status: 'danger',
    message:
      'Long English log entry verifying wrapping behavior under narrow viewports: upstream request timeout occurred while flushing buffered telemetry events to the regional collector endpoint.',
  },
  {
    id: 'LOG-LONG-ESCAPE-SAMPLE-003',
    timestamp: '2026-09-01 11:20 UTC',
    status: 'success',
    message: "文字列表示確認: <script>alert('log-sample')</script> / () [] <> & / 日本語とEnglishの混在行。",
  },
]

const defaultTimestamps: readonly string[] = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
]

const defaultSeriesValues: Record<SeriesId, readonly number[]> = {
  'series-a': [18, 24, 21, 30, 36, 32, 41, 45, 39, 48, 52, 46],
  'series-b': [10, 14, 16, 12, 20, 26, 22, 28, 31, 25, 29, 34],
  'series-c': [4, 6, 5, 9, 14, 8, 11, 15, 7, 12, 10, 13],
}

const defaultSeriesLabels: Record<SeriesId, string> = {
  'series-a': '系列A',
  'series-b': '系列B',
  'series-c': '系列C',
}

const longSeriesLabels: Record<SeriesId, string> = {
  'series-a': '系列A（プライマリ接続・再送処理カウント確認用ロングラベル）',
  'series-b': '系列B（Primary throughput & retry queue depth verification series）',
  'series-c': '系列C（タイムアウトおよび異常検知イベント記録用の補助系列ラベル）',
}

function cloneLogs(entries: readonly LogEntry[]): LogEntry[] {
  return entries.map(entry => ({ ...entry }))
}

function createSeriesRecord(
  labels: Record<SeriesId, string>,
  valuesBySeries: Record<SeriesId, readonly number[]>,
): Record<SeriesId, SeriesData> {
  return {
    'series-a': { id: 'series-a', label: labels['series-a'], values: [...valuesBySeries['series-a']] },
    'series-b': { id: 'series-b', label: labels['series-b'], values: [...valuesBySeries['series-b']] },
    'series-c': { id: 'series-c', label: labels['series-c'], values: [...valuesBySeries['series-c']] },
  }
}

export function createLogsDataset(scenario: LogsScenario): LogsDataset {
  if (scenario === 'empty') {
    return {
      logs: [],
      timestamps: [],
      dateLabel: '2026-09-01 UTC',
      unit: '件',
      series: createSeriesRecord(defaultSeriesLabels, {
        'series-a': [],
        'series-b': [],
        'series-c': [],
      }),
    }
  }

  if (scenario === 'long-content') {
    return {
      logs: cloneLogs([...defaultLogs, ...longContentExtraLogs]),
      timestamps: [...defaultTimestamps],
      dateLabel: '2026-09-01 UTC',
      unit: '件',
      series: createSeriesRecord(longSeriesLabels, defaultSeriesValues),
    }
  }

  return {
    logs: cloneLogs(defaultLogs),
    timestamps: [...defaultTimestamps],
    dateLabel: '2026-09-01 UTC',
    unit: '件',
    series: createSeriesRecord(defaultSeriesLabels, defaultSeriesValues),
  }
}
