import { useMemo, useState } from 'react'
import { Panel } from '../../../ui/Panel/Panel'
import { LogFilter } from '../LogFilter/LogFilter'
import { LogTable } from '../LogTable/LogTable'
import { SeriesChart } from '../SeriesChart/SeriesChart'
import { createLogsDataset } from '../logsFixtures'
import {
  countLogsByStatus,
  filterLogs,
  hasActiveLogFilter,
  toggleSeriesSelection,
} from '../logsState'
import { seriesIds } from '../logsTypes'
import type { LogStatusFilter, LogsScenario, SeriesId } from '../logsTypes'
import styles from './LogsScreen.module.css'

type LogsScreenProps = {
  scenario: LogsScenario
}

export function LogsScreen({ scenario }: LogsScreenProps) {
  const dataset = useMemo(() => createLogsDataset(scenario), [scenario])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<LogStatusFilter>('all')
  const [selectedSeries, setSelectedSeries] = useState<SeriesId[]>([...seriesIds])

  const filteredLogs = useMemo(
    () => filterLogs(dataset.logs, { query, status: statusFilter }),
    [dataset.logs, query, statusFilter],
  )
  const filteredCounts = useMemo(() => countLogsByStatus(filteredLogs), [filteredLogs])
  const activeFilter = hasActiveLogFilter({ query, status: statusFilter })

  function resetFilter() {
    setQuery('')
    setStatusFilter('all')
  }

  return (
    <div className={styles.layout}>
      <SeriesChart
        timestamps={dataset.timestamps}
        dateLabel={dataset.dateLabel}
        unit={dataset.unit}
        series={dataset.series}
        selectedSeries={selectedSeries}
        onToggleSeries={target => setSelectedSeries(current => toggleSeriesSelection(current, target))}
      />

      <Panel
        as="section"
        density="comfortable"
        aria-labelledby="logs-table-title"
        header={
          <div className={styles.logHeader}>
            <h2 id="logs-table-title" className={styles.logTitle}>ログ一覧（サンプル）</h2>
            <p className={styles.logMeta}>時刻表記: UTC / 検索対象: ID・本文</p>
          </div>
        }
      >
        <div className={styles.logBody}>
          <LogFilter
            query={query}
            status={statusFilter}
            hasActiveFilter={activeFilter}
            filteredCount={filteredLogs.length}
            totalCount={dataset.logs.length}
            counts={filteredCounts}
            onQueryChange={setQuery}
            onStatusChange={setStatusFilter}
            onResetFilter={resetFilter}
          />
          <LogTable
            logs={filteredLogs}
            totalCount={dataset.logs.length}
            onResetFilter={resetFilter}
          />
          <p className={styles.srStatus} role="status" aria-atomic="true">
            {`ログ表示件数: ${String(filteredLogs.length)} / ${String(dataset.logs.length)} 件`}
          </p>
        </div>
      </Panel>
    </div>
  )
}
