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
  {
    id: 'LOG-20260901-013',
    timestamp: '2026-09-01 11:00 UTC',
    status: 'success',
    message: 'リージョンAの配信ノードへ設定変更を反映しました。',
  },
  {
    id: 'LOG-20260901-014',
    timestamp: '2026-09-01 11:10 UTC',
    status: 'warning',
    message: '再送キューの滞留件数が一時的に増加しています（閾値 40 件）。',
  },
  {
    id: 'LOG-20260901-015',
    timestamp: '2026-09-01 11:20 UTC',
    status: 'success',
    message: '接続帯域の自動調整により配信遅延が解消しました。',
  },
  {
    id: 'LOG-20260901-016',
    timestamp: '2026-09-01 11:30 UTC',
    status: 'danger',
    message: '外部Webhookエンドポイントがステータス 503 を返しました。',
  },
  {
    id: 'LOG-20260901-017',
    timestamp: '2026-09-01 11:40 UTC',
    status: 'success',
    message: '待機ジョブの再配信が完了し、通常運転へ復帰しました。',
  },
  {
    id: 'LOG-20260901-018',
    timestamp: '2026-09-01 11:50 UTC',
    status: 'warning',
    message: 'TLS証明書の有効期限まで残り14日です。更新計画を確認してください。',
  },
  {
    id: 'LOG-20260901-019',
    timestamp: '2026-09-01 12:00 UTC',
    status: 'success',
    message: '正午バッチのテレメトリ集計を保存しました（360件処理）。',
  },
  {
    id: 'LOG-20260901-020',
    timestamp: '2026-09-01 12:10 UTC',
    status: 'success',
    message: 'セカンダリノードとのハートビート同期を確認しました。',
  },
  {
    id: 'LOG-20260901-021',
    timestamp: '2026-09-01 12:20 UTC',
    status: 'warning',
    message: 'キャッシュヒット率が 72% まで低下しています（監視対象）。',
  },
  {
    id: 'LOG-20260901-022',
    timestamp: '2026-09-01 12:30 UTC',
    status: 'danger',
    message: '署名ヘッダー検証に失敗したリクエストを1件拒否しました。',
  },
  {
    id: 'LOG-20260901-023',
    timestamp: '2026-09-01 12:40 UTC',
    status: 'success',
    message: 'チャンネル購読リストの差分更新を適用しました。',
  },
  {
    id: 'LOG-20260901-024',
    timestamp: '2026-09-01 12:50 UTC',
    status: 'success',
    message: 'ワーカープール #03 の再起動とヘルスチェックを通過しました。',
  },
  {
    id: 'LOG-20260901-025',
    timestamp: '2026-09-01 13:00 UTC',
    status: 'warning',
    message: '一時インデックスの圧縮処理が通常より長く継続しています。',
  },
  {
    id: 'LOG-20260901-026',
    timestamp: '2026-09-01 13:10 UTC',
    status: 'success',
    message: 'インデックス圧縮が完了し、メモリ使用量が安定しました。',
  },
  {
    id: 'LOG-20260901-027',
    timestamp: '2026-09-01 13:20 UTC',
    status: 'danger',
    message: 'ストレージ書き込み権限エラーによりアーカイブ出力を中断しました。',
  },
  {
    id: 'LOG-20260901-028',
    timestamp: '2026-09-01 13:30 UTC',
    status: 'success',
    message: '代替ボリュームへのアーカイブ出力を再実行し成功しました。',
  },
  {
    id: 'LOG-20260901-029',
    timestamp: '2026-09-01 13:40 UTC',
    status: 'warning',
    message: '同時接続数が上限の 85% に近づいています。',
  },
  {
    id: 'LOG-20260901-030',
    timestamp: '2026-09-01 13:50 UTC',
    status: 'success',
    message: 'アイドル状態のセッション 18 件を正常にクローズしました。',
  },
  {
    id: 'LOG-20260901-031',
    timestamp: '2026-09-01 14:00 UTC',
    status: 'success',
    message: '定時監査ログのチェックサム検証が完了しました。',
  },
  {
    id: 'LOG-20260901-032',
    timestamp: '2026-09-01 14:10 UTC',
    status: 'warning',
    message: 'クライアント再接続の試行回数が短時間で増加しました。',
  },
  {
    id: 'LOG-20260901-033',
    timestamp: '2026-09-01 14:20 UTC',
    status: 'danger',
    message: 'ペイロード形式不正のためバッチ取り込み #218 を停止しました。',
  },
  {
    id: 'LOG-20260901-034',
    timestamp: '2026-09-01 14:30 UTC',
    status: 'success',
    message: '修正済みバッチ #218 の再取り込みが完了しました。',
  },
  {
    id: 'LOG-20260901-035',
    timestamp: '2026-09-01 14:40 UTC',
    status: 'success',
    message: '監視エージェントの定期レポート送信を確認しました。',
  },
  {
    id: 'LOG-20260901-036',
    timestamp: '2026-09-01 14:50 UTC',
    status: 'success',
    message: '午後区間の全ヘルスチェックが正常終了しました（200 OK）。',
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
  '06:00',
  '06:30',
  '07:00',
  '07:30',
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
  '18:30',
  '19:00',
  '19:30',
  '20:00',
  '20:30',
  '21:00',
  '21:30',
  '22:00',
  '22:30',
  '23:00',
  '23:30',
]

const defaultSeriesValues: Record<SeriesId, readonly number[]> = {
  'series-a': [12, 15, 19, 17, 22, 26, 18, 24, 21, 30, 36, 32, 41, 45, 39, 48, 52, 46, 44, 50, 56, 53, 47, 42, 49, 58, 61, 55, 46, 40, 35, 31, 28, 24, 20, 18],
  'series-b': [6, 8, 9, 11, 13, 15, 10, 14, 16, 12, 20, 26, 22, 28, 31, 25, 29, 34, 30, 27, 33, 36, 32, 29, 24, 28, 35, 33, 27, 23, 21, 18, 16, 13, 11, 9],
  'series-c': [2, 3, 4, 3, 5, 7, 4, 6, 5, 9, 14, 8, 11, 15, 7, 12, 10, 13, 9, 11, 16, 14, 10, 8, 12, 15, 17, 13, 9, 7, 6, 5, 4, 4, 3, 2],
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
