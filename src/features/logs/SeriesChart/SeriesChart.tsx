import { Checkbox } from '../../../ui/Checkbox/Checkbox'
import { Panel } from '../../../ui/Panel/Panel'
import { chartIndependenceNote, seriesDefinitions } from '../logsContent'
import { computeYAxisScale, layoutEndLabels, summarizeSeries } from '../logsState'
import { seriesIds } from '../logsTypes'
import type { SeriesData, SeriesId, SeriesMarker } from '../logsTypes'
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
  const hasData = timestamps.length > 0
  const activeSeriesList = selectedSeries.map(id => series[id])
  const scale = computeYAxisScale(activeSeriesList)
  const pointCount = timestamps.length

  const xAt = (index: number) =>
    pointCount <= 1 ? MARGIN_LEFT + PLOT_WIDTH / 2 : MARGIN_LEFT + (index / (pointCount - 1)) * PLOT_WIDTH

  const yAt = (value: number) => MARGIN_TOP + PLOT_HEIGHT - (value / scale.max) * PLOT_HEIGHT

  const endLabelItems = hasData
    ? activeSeriesList.flatMap(item => {
        const lastValue = item.values.at(-1)
        return typeof lastValue === 'number' ? [{ id: item.id, y: yAt(lastValue) }] : []
      })
    : []
  const placedEndLabels = layoutEndLabels(endLabelItems, 18, MARGIN_TOP + 8, MARGIN_TOP + PLOT_HEIGHT - 4)

  const summaries = activeSeriesList.flatMap(item => {
    const summary = summarizeSeries(item, timestamps)
    return summary ? [summary] : []
  })

  const selectedLabelSummary = activeSeriesList.length > 0
    ? activeSeriesList.map(item => item.label).join('、')
    : 'なし'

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
            <div className={styles.chartScroll} tabIndex={0} role="region" aria-label="時系列折れ線グラフ">
              <svg
                className={styles.chartSvg}
                viewBox={`0 0 ${String(CHART_WIDTH)} ${String(CHART_HEIGHT)}`}
                role="img"
                aria-labelledby="logs-chart-svg-title logs-chart-svg-desc"
              >
                <title id="logs-chart-svg-title">時系列サンプルグラフ（単位: {unit}）</title>
                <desc id="logs-chart-svg-desc">
                  期間 {dateLabel} {timestamps[0]} から {timestamps[timestamps.length - 1]}。表示中の系列: {selectedLabelSummary}。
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

                {timestamps.map((time, index) => {
                  if (pointCount > 8 && index % 2 === 1 && index !== pointCount - 1) {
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

                {activeSeriesList.map(item => {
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

            <div className={styles.summarySection}>
              <h3 className={styles.subheading}>要約（選択中の系列）</h3>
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
                  時系列データの数表（単位: {unit} / 時刻: {dateLabel}）
                </caption>
                <thead>
                  <tr>
                    <th scope="col">時刻 (UTC)</th>
                    {activeSeriesList.map(item => {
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
                  {timestamps.map((time, index) => (
                    <tr key={time}>
                      <th scope="row" className={styles.timeCell}>{time}</th>
                      {activeSeriesList.map(item => (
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
