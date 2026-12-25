import { Button } from '../../../ui/Button/Button'
import { Status } from '../../../ui/Status/Status'
import { logStatusLabels } from '../logsContent'
import type { LogEntry } from '../logsTypes'
import styles from './LogTable.module.css'

type LogTableProps = {
  logs: readonly LogEntry[]
  totalCount: number
  onResetFilter: () => void
}

export function LogTable({ logs, totalCount, onResetFilter }: LogTableProps) {
  if (totalCount === 0) {
    return (
      <div className={styles.emptyState} role="status">
        <p>ログデータはありません（0件）。確認用設定で標準または長文シナリオを選ぶとサンプルログを表示します。</p>
      </div>
    )
  }

  if (logs.length === 0) {
    return (
      <div className={styles.emptyState} role="status">
        <p>条件に一致するログはありません。</p>
        <Button variant="secondary" onClick={onResetFilter}>
          検索・絞り込み条件を戻す
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="ログ一覧">
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">日時 (UTC)</th>
            <th scope="col">ID</th>
            <th scope="col">状態</th>
            <th scope="col">本文</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(entry => (
            <tr key={entry.id}>
              <td className={styles.timestampCell}>{entry.timestamp}</td>
              <td className={styles.idCell}>{entry.id}</td>
              <td className={styles.statusCell}>
                <Status tone={entry.status}>{logStatusLabels[entry.status]}</Status>
              </td>
              <td className={styles.messageCell}>{entry.message}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
