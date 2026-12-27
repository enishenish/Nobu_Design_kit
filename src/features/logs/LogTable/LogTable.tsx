import { useCallback, useEffect, useRef, useState } from 'react'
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

type ScrollMetrics = {
  scrollPercent: number
  canScrollUp: boolean
  canScrollDown: boolean
  isScrollable: boolean
}

const initialScrollMetrics: ScrollMetrics = {
  scrollPercent: 0,
  canScrollUp: false,
  canScrollDown: false,
  isScrollable: false,
}

function measureScroll(element: HTMLDivElement): ScrollMetrics {
  const maxScroll = element.scrollHeight - element.clientHeight
  if (maxScroll <= 1) {
    return initialScrollMetrics
  }
  const scrollTop = Math.max(0, Math.min(maxScroll, element.scrollTop))
  return {
    scrollPercent: Math.round((scrollTop / maxScroll) * 100),
    canScrollUp: scrollTop > 2,
    canScrollDown: scrollTop < maxScroll - 2,
    isScrollable: true,
  }
}

function preferredScrollBehavior(): ScrollBehavior {
  if (
    typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'auto'
  }
  return 'smooth'
}

export function LogTable({ logs, totalCount, onResetFilter }: LogTableProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [scrollState, setScrollState] = useState<ScrollMetrics>(initialScrollMetrics)

  const syncScrollMetrics = useCallback(() => {
    const container = scrollRef.current
    if (!container) {
      return
    }
    const next = measureScroll(container)
    setScrollState(current =>
      current.scrollPercent === next.scrollPercent
      && current.canScrollUp === next.canScrollUp
      && current.canScrollDown === next.canScrollDown
      && current.isScrollable === next.isScrollable
        ? current
        : next,
    )
  }, [])

  useEffect(() => {
    const container = scrollRef.current
    if (!container) {
      return
    }
    container.scrollTop = 0
    const frameId = window.requestAnimationFrame(syncScrollMetrics)
    const observer = new ResizeObserver(syncScrollMetrics)
    observer.observe(container)
    return () => {
      window.cancelAnimationFrame(frameId)
      observer.disconnect()
    }
  }, [logs, syncScrollMetrics])

  const jumpTo = (target: 'top' | 'down' | 'bottom') => {
    const container = scrollRef.current
    if (!container) {
      return
    }
    const behavior = preferredScrollBehavior()
    if (target === 'top') {
      container.scrollTo({ top: 0, behavior })
      return
    }
    if (target === 'bottom') {
      container.scrollTo({ top: container.scrollHeight, behavior })
      return
    }
    const step = Math.max(120, Math.round(container.clientHeight * 0.8))
    container.scrollBy({ top: step, behavior })
  }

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
    <div className={styles.wrapper}>
      <div className={styles.scrollToolbar}>
        <span className={styles.scrollMeta}>
          {`表示中: ${String(logs.length)} 件${scrollState.isScrollable ? ` / 縦スクロール ${String(scrollState.scrollPercent)}%` : ''}`}
        </span>
        {scrollState.isScrollable && (
          <div className={styles.jumpActions}>
            <Button
              variant="secondary"
              className={styles.jumpButton}
              disabled={!scrollState.canScrollUp}
              onClick={() => jumpTo('top')}
            >
              先頭へ <span aria-hidden="true">↑</span>
            </Button>
            <Button
              variant="secondary"
              className={styles.jumpButton}
              disabled={!scrollState.canScrollDown}
              onClick={() => jumpTo('down')}
            >
              下へ <span aria-hidden="true">↓</span>
            </Button>
            <Button
              variant="secondary"
              className={styles.jumpButton}
              disabled={!scrollState.canScrollDown}
              onClick={() => jumpTo('bottom')}
            >
              末尾へ <span aria-hidden="true">⤓</span>
            </Button>
          </div>
        )}
      </div>
      <div
        ref={scrollRef}
        className={styles.tableScroll}
        tabIndex={0}
        role="region"
        aria-label="ログ一覧"
        onScroll={syncScrollMetrics}
      >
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
    </div>
  )
}
