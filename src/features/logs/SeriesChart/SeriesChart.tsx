import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Button } from '../../../ui/Button/Button'
import { Checkbox } from '../../../ui/Checkbox/Checkbox'
import { Panel } from '../../../ui/Panel/Panel'
import { Slider } from '../../../ui/Slider/Slider'
import { chartIndependenceNote, seriesDefinitions } from '../logsContent'
import {
  buildWindowTickLabels,
  computeChartWindow,
  computeYAxisScale,
  layoutEndLabels,
  sliceSeriesWindow,
  summarizeSeries,
} from '../logsState'
import { chartWindowPresets, seriesIds } from '../logsTypes'
import type { ChartWindowSize, SeriesData, SeriesId, SeriesMarker } from '../logsTypes'
import styles from './SeriesChart.module.css'

type SeriesChartProps = {
  timestamps: readonly string[]
  dateLabel: string
  unit: string
  series: Record<SeriesId, SeriesData>
  selectedSeries: readonly SeriesId[]
  onToggleSeries: (id: SeriesId) => void
}

const CHART_WIDTH = 760
const CHART_HEIGHT = 288
const MARGIN_LEFT = 56
const MARGIN_RIGHT = 112
const MARGIN_TOP = 24
const MARGIN_BOTTOM = 40
const PLOT_WIDTH = CHART_WIDTH - MARGIN_LEFT - MARGIN_RIGHT
const PLOT_HEIGHT = CHART_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM

const DRAG_STEP_PX = 32
const WHEEL_STEP_PX = 36

const windowPresetLabels: Record<ChartWindowSize, string> = {
  8: '8点',
  12: '12点',
  0: '全期間',
}

function renderMarker(marker: SeriesMarker, x: number, y: number, color: string, size = 4) {
  if (marker === 'circle') {
    return <circle cx={x} cy={y} r={size} fill={color} />
  }
  if (marker === 'square') {
    return <rect x={x - size} y={y - size} width={size * 2} height={size * 2} fill={color} />
  }
  const points = `${String(x)},${String(y - size - 1)} ${String(x + size + 1)},${String(y)} ${String(x)},${String(y + size + 1)} ${String(x - size - 1)},${String(y)}`
  return <polygon points={points} fill={color} />
}

export function SeriesChart({
  timestamps,
  dateLabel,
  unit,
  series,
  selectedSeries,
  onToggleSeries,
}: SeriesChartProps) {
  const [windowSize, setWindowSize] = useState<ChartWindowSize>(12)
  const [windowStart, setWindowStart] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const dragStateRef = useRef<{ pointerId: number; lastX: number } | null>(null)
  const chartScrollRef = useRef<HTMLDivElement | null>(null)
  const wheelAccumRef = useRef(0)

  const hasData = timestamps.length > 0
  const activeSeriesList = selectedSeries.map(id => series[id])
  const scale = computeYAxisScale(activeSeriesList)
  const range = computeChartWindow(timestamps.length, windowSize, windowStart)
  const windowed = sliceSeriesWindow(activeSeriesList, timestamps, range)
  const visibleTimestamps = windowed.timestamps
  const visibleSeriesList = windowed.seriesList
  const pointCount = visibleTimestamps.length
  const stepSpan = Math.max(1, Math.floor(range.visibleCount / 2))
  const maxStartIndex = range.maxStartIndex
  const canSlide = maxStartIndex > 0

  const shiftWindow = useCallback((delta: number) => {
    setWindowStart(current => {
      const clamped = Math.max(0, Math.min(maxStartIndex, current))
      return Math.max(0, Math.min(maxStartIndex, clamped + delta))
    })
  }, [maxStartIndex])

  const handleWindowSizeChange = (nextSize: ChartWindowSize) => {
    wheelAccumRef.current = 0
    setWindowSize(nextSize)
    setWindowStart(current => {
      const nextRange = computeChartWindow(timestamps.length, nextSize, current)
      return nextRange.startIndex
    })
  }

  useEffect(() => {
    wheelAccumRef.current = 0
    const container = chartScrollRef.current
    if (!container || !canSlide) {
      return
    }
    const handleNativeWheel = (event: globalThis.WheelEvent) => {
      const horizontalDelta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.shiftKey && event.deltaY !== 0
            ? event.deltaY
            : 0
      if (horizontalDelta === 0) {
        return
      }
      event.preventDefault()
      wheelAccumRef.current += horizontalDelta
      if (Math.abs(wheelAccumRef.current) >= WHEEL_STEP_PX) {
        const steps = Math.trunc(wheelAccumRef.current / WHEEL_STEP_PX)
        wheelAccumRef.current -= steps * WHEEL_STEP_PX
        shiftWindow(steps)
      }
    }
    container.addEventListener('wheel', handleNativeWheel, { passive: false })
    return () => {
      container.removeEventListener('wheel', handleNativeWheel)
    }
  }, [canSlide, shiftWindow])

  const handleChartKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canSlide || event.currentTarget.scrollWidth > event.currentTarget.clientWidth) {
      return
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      shiftWindow(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      shiftWindow(1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      setWindowStart(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setWindowStart(range.maxStartIndex)
    }
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!canSlide || event.button !== 0) {
      return
    }
    dragStateRef.current = { pointerId: event.pointerId, lastX: event.clientX }
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }
    const deltaX = event.clientX - drag.lastX
    if (Math.abs(deltaX) < DRAG_STEP_PX) {
      return
    }
    const steps = Math.trunc(deltaX / DRAG_STEP_PX)
    drag.lastX += steps * DRAG_STEP_PX
    shiftWindow(-steps)
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }
    dragStateRef.current = null
    setIsDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const xAt = (index: number) =>
    pointCount <= 1 ? MARGIN_LEFT + PLOT_WIDTH / 2 : MARGIN_LEFT + (index / (pointCount - 1)) * PLOT_WIDTH

  const yAt = (value: number) => MARGIN_TOP + PLOT_HEIGHT - (value / scale.max) * PLOT_HEIGHT

  const endLabelItems = hasData
    ? visibleSeriesList.flatMap(item => {
        const lastValue = item.values.at(-1)
        return typeof lastValue === 'number' ? [{ id: item.id, y: yAt(lastValue) }] : []
      })
    : []
  const placedEndLabels = layoutEndLabels(endLabelItems, 18, MARGIN_TOP + 8, MARGIN_TOP + PLOT_HEIGHT - 4)

  const summaries = visibleSeriesList.flatMap(item => {
    const summary = summarizeSeries(item, visibleTimestamps)
    return summary ? [summary] : []
  })

  const selectedLabelSummary = activeSeriesList.length > 0
    ? activeSeriesList.map(item => item.label).join('、')
    : 'なし'
  const windowLabel = hasData
    ? `${visibleTimestamps[0]} – ${visibleTimestamps[visibleTimestamps.length - 1]} UTC`
    : ''
  const windowTickLabels = buildWindowTickLabels(timestamps, range.maxStartIndex, 5)

  return (
    <Panel
      as="section"
      density="comfortable"
      aria-labelledby="logs-chart-title"
      header={
        <div className={styles.header}>
          <h2 id="logs-chart-title" className={styles.title}>時系列グラフ（サンプル）</h2>
          <p className={styles.meta}>単位: {unit} / 時刻: {dateLabel}</p>
        </div>
      }
    >
      <div className={styles.stack}>
        <p className={styles.note}>{chartIndependenceNote}</p>

        <fieldset className={styles.seriesFieldset}>
          <legend className={styles.legend}>表示する系列</legend>
          <div className={styles.checkboxGrid}>
            {seriesIds.map(id => {
              const def = seriesDefinitions[id]
              const item = series[id]
              const checked = selectedSeries.includes(id)
              const color = `var(${def.tokenVar})`
              return (
                <Checkbox
                  key={id}
                  className={styles.seriesCheckbox}
                  checked={checked}
                  onChange={() => onToggleSeries(id)}
                  label={
                    <span className={styles.checkboxLabelContent}>
                      <svg
                        className={styles.legendSwatch}
                        width="32"
                        height="14"
                        viewBox="0 0 32 14"
                        aria-hidden="true"
                      >
                        <line
                          x1="2"
                          y1="7"
                          x2="30"
                          y2="7"
                          stroke={color}
                          strokeWidth="2"
                          strokeDasharray={def.dashArray || undefined}
                        />
                        {renderMarker(def.marker, 16, 7, color, 3.5)}
                      </svg>
                      <span className={styles.checkboxText}>
                        <span className={styles.seriesName}>{item.label}</span>
                        <span className={styles.seriesPattern}>（{def.lineStyleLabel}・{def.markerLabel}）</span>
                      </span>
                    </span>
                  }
                />
              )
            })}
          </div>
        </fieldset>

        {!hasData ? (
          <div className={styles.emptyBox} role="status">
            <p>時系列データはありません（0点）。確認用設定で標準または長文シナリオを選ぶとサンプルグラフを表示します。</p>
          </div>
        ) : activeSeriesList.length === 0 ? (
          <div className={styles.emptyBox} role="status">
            <p>表示する系列を選択してください。</p>
          </div>
        ) : (
          <>
            <div className={styles.windowToolbar}>
              <div className={styles.windowControls} role="group" aria-label="グラフの表示点数">
                {chartWindowPresets.map(preset => (
                  <button
                    key={preset}
                    type="button"
                    className={styles.windowButton}
                    aria-pressed={windowSize === preset}
                    onClick={() => handleWindowSizeChange(preset)}
                  >
                    {windowPresetLabels[preset]}
                  </button>
                ))}
              </div>
              <div className={styles.windowActions}>
                <span className={styles.windowRange}>
                  {`${windowLabel}（${String(range.startIndex + 1)}–${String(range.endIndex)} / ${String(timestamps.length)}点）`}
                </span>
                <div className={styles.stepGroup}>
                  <Button
                    variant="secondary"
                    className={styles.stepButton}
                    disabled={!canSlide || range.startIndex === 0}
                    onClick={() => shiftWindow(-stepSpan)}
                  >
                    <span aria-hidden="true">←</span> 前へ
                  </Button>
                  <Button
                    variant="secondary"
                    className={styles.stepButton}
                    disabled={!canSlide || range.startIndex >= range.maxStartIndex}
                    onClick={() => shiftWindow(stepSpan)}
                  >
                    次へ <span aria-hidden="true">→</span>
                  </Button>
                </div>
              </div>
            </div>

            <div
              ref={chartScrollRef}
              className={styles.chartScroll}
              tabIndex={0}
              role="region"
              aria-label="時系列折れ線グラフ"
              data-slidable={canSlide ? 'true' : undefined}
              data-dragging={isDragging ? 'true' : undefined}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={handleChartKeyDown}
            >
              <svg
                className={styles.chartSvg}
                viewBox={`0 0 ${String(CHART_WIDTH)} ${String(CHART_HEIGHT)}`}
                role="img"
                aria-labelledby="logs-chart-svg-title logs-chart-svg-desc"
              >
                <title id="logs-chart-svg-title">時系列サンプルグラフ（単位: {unit}）</title>
                <desc id="logs-chart-svg-desc">
                  期間 {dateLabel} {visibleTimestamps[0]} から {visibleTimestamps[visibleTimestamps.length - 1]}。表示中の系列: {selectedLabelSummary}。
                </desc>

                <text
                  x={MARGIN_LEFT - 10}
                  y={MARGIN_TOP - 10}
                  textAnchor="end"
                  className={styles.axisUnit}
                >
                  {unit}
                </text>

                {scale.ticks.map(tick => {
                  const y = yAt(tick)
                  return (
                    <g key={tick}>
                      <line
                        x1={MARGIN_LEFT}
                        y1={y}
                        x2={CHART_WIDTH - MARGIN_RIGHT}
                        y2={y}
                        className={tick === 0 ? styles.axisLine : styles.gridLine}
                      />
                      <text x={MARGIN_LEFT - 10} y={y + 4} textAnchor="end" className={styles.axisLabel}>
                        {tick}
                      </text>
                    </g>
                  )
                })}

                <line
                  x1={MARGIN_LEFT}
                  y1={MARGIN_TOP}
                  x2={MARGIN_LEFT}
                  y2={MARGIN_TOP + PLOT_HEIGHT}
                  className={styles.axisLine}
                />

                {visibleTimestamps.map((time, index) => {
                  if (pointCount > 14 && index % 4 !== 0 && index !== pointCount - 1) {
                    return null
                  }
                  if (pointCount > 8 && pointCount <= 14 && index % 2 === 1 && index !== pointCount - 1) {
                    return null
                  }
                  const x = xAt(index)
                  return (
                    <g key={time}>
                      <line
                        x1={x}
                        y1={MARGIN_TOP + PLOT_HEIGHT}
                        x2={x}
                        y2={MARGIN_TOP + PLOT_HEIGHT + 5}
                        className={styles.axisLine}
                      />
                      <text
                        x={x}
                        y={MARGIN_TOP + PLOT_HEIGHT + 22}
                        textAnchor="middle"
                        className={styles.axisLabel}
                      >
                        {time}
                      </text>
                    </g>
                  )
                })}

                {visibleSeriesList.map(item => {
                  const def = seriesDefinitions[item.id]
                  const color = `var(${def.tokenVar})`
                  const points = item.values
                    .map((value, index) => `${String(xAt(index))},${String(yAt(value))}`)
                    .join(' ')
                  const lastValue = item.values.at(-1)
                  const labelY = placedEndLabels[item.id]

                  return (
                    <g key={item.id}>
                      <polyline
                        fill="none"
                        stroke={color}
                        strokeWidth="2.5"
                        strokeDasharray={def.dashArray || undefined}
                        points={points}
                      />
                      {item.values.map((value, index) => (
                        <g key={`${item.id}-${String(index)}`}>
                          {renderMarker(def.marker, xAt(index), yAt(value), color)}
                        </g>
                      ))}
                      {typeof lastValue === 'number' && typeof labelY === 'number' && (
                        <text
                          x={CHART_WIDTH - MARGIN_RIGHT + 10}
                          y={labelY + 4}
                          fill={color}
                          className={styles.endLabel}
                        >
                          {def.shortLabel}: {lastValue}{unit}
                        </text>
                      )}
                    </g>
                  )
                })}
              </svg>
            </div>

            {canSlide && (
              <div className={styles.sliderBox}>
                <Slider
                  label="時間軸をスライド"
                  min={0}
                  max={range.maxStartIndex}
                  step={1}
                  value={range.startIndex}
                  unit=""
                  valueDisplay={windowLabel}
                  tickLabels={windowTickLabels}
                  onChange={event => setWindowStart(Number(event.target.value))}
                />
                <p className={styles.slideHint}>
                  スライダー・左右ドラッグ・横スクロール・矢印キーで表示期間をスライドできます。
                </p>
              </div>
            )}

            <div className={styles.summarySection}>
              <h3 className={styles.subheading}>要約（表示期間の選択系列）</h3>
              <ul className={styles.summaryList}>
                {summaries.map(summary => {
                  const def = seriesDefinitions[summary.id]
                  return (
                    <li key={summary.id} className={styles.summaryItem}>
                      <span className={styles.summaryName}>
                        <span
                          className={styles.summaryDot}
                          style={{ backgroundColor: `var(${def.tokenVar})` }}
                          aria-hidden="true"
                        />
                        <span>{summary.label}</span>
                      </span>
                      <span className={styles.summaryValues}>
                        最新 {summary.latest}{unit}（{summary.latestTime} UTC） / 最小 {summary.min}{unit}（{summary.minTime}） / 最大 {summary.max}{unit}（{summary.maxTime}） / 合計 {summary.total}{unit}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="時系列データの数表">
              <table className={styles.dataTable}>
                <caption className={styles.tableCaption}>
                  時系列データの数表（単位: {unit} / 時刻: {dateLabel} / 表示: {windowLabel}）
                </caption>
                <thead>
                  <tr>
                    <th scope="col">時刻 (UTC)</th>
                    {visibleSeriesList.map(item => {
                      const def = seriesDefinitions[item.id]
                      return (
                        <th key={item.id} scope="col" className={styles.numericCol}>
                          <span className={styles.colLabel}>{item.label}</span>
                          <span className={styles.colSub}>（{def.lineStyleLabel}・{def.markerLabel} / {unit}）</span>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  {visibleTimestamps.map((time, index) => (
                    <tr key={time}>
                      <th scope="row" className={styles.timeCell}>{time}</th>
                      {visibleSeriesList.map(item => (
                        <td key={item.id} className={styles.numericCell}>
                          {item.values[index]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Panel>
  )
}
