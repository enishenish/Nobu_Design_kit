import { Button } from '../../../ui/Button/Button'
import { ControlFrame } from '../../../ui/ControlFrame/ControlFrame'
import { Field } from '../../../ui/Field/Field'
import { logStatusLabels } from '../logsContent'
import { isLogStatusFilter, logStatusFilters } from '../logsTypes'
import type { LogStatusFilter } from '../logsTypes'
import styles from './LogFilter.module.css'

type LogFilterProps = {
  query: string
  status: LogStatusFilter
  hasActiveFilter: boolean
  filteredCount: number
  totalCount: number
  counts: Record<LogStatusFilter, number>
  onQueryChange: (value: string) => void
  onStatusChange: (value: LogStatusFilter) => void
  onResetFilter: () => void
}

export function LogFilter({
  query,
  status,
  hasActiveFilter,
  filteredCount,
  totalCount,
  counts,
  onQueryChange,
  onStatusChange,
  onResetFilter,
}: LogFilterProps) {
  return (
    <div className={styles.filterBlock}>
      <div className={styles.controls}>
        <Field
          className={styles.searchField}
          label="ログ検索（ID・本文）"
          type="text"
          value={query}
          placeholder="例: 接続 / timeout / LOG-20260901-003"
          onChange={event => onQueryChange(event.target.value)}
        />
        <div className={styles.statusControl}>
          <label htmlFor="log-status-filter" className={styles.statusLabel}>状態</label>
          <ControlFrame className={styles.statusFrame}>
            <select
              id="log-status-filter"
              value={status}
              onChange={event => {
                const value = event.target.value
                if (isLogStatusFilter(value)) {
                  onStatusChange(value)
                }
              }}
            >
              {logStatusFilters.map(option => (
                <option key={option} value={option}>
                  {logStatusLabels[option]}
                </option>
              ))}
            </select>
          </ControlFrame>
        </div>
        <Button
          variant="secondary"
          disabled={!hasActiveFilter}
          onClick={onResetFilter}
          className={styles.resetButton}
        >
          条件を戻す
        </Button>
      </div>
      <div className={styles.summaryBar}>
        <span className={styles.countText}>
          表示中: <strong>{filteredCount}</strong> / {totalCount} 件
        </span>
        <span className={styles.breakdown}>
          正常 {counts.success} / 注意 {counts.warning} / エラー {counts.danger}
        </span>
      </div>
    </div>
  )
}
