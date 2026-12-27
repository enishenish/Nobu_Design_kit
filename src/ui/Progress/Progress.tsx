import type { CSSProperties, ComponentProps } from 'react'
import { Bracket } from '../Bracket/Bracket'
import styles from './Progress.module.css'

export type ProgressProps = ComponentProps<'div'> & {
  value: number
  max?: number
  label: string
  statusText?: string
  complete?: boolean
  showPercent?: boolean
}

export function Progress({
  value,
  max = 100,
  label,
  statusText,
  complete = false,
  showPercent = true,
  className,
  style,
  ...props
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(max, value))
  const percent = max > 0 ? (clamped / max) * 100 : 0
  const whole = Math.floor(percent)
  const progressStyle = { ...style, '--progress-value': `${String(percent)}%` } as CSSProperties

  return (
    <div
      {...props}
      className={[styles.wrapper, className].filter(Boolean).join(' ')}
      style={progressStyle}
      data-complete={complete ? 'true' : undefined}
    >
      {(statusText !== undefined || showPercent) && (
        <div className={styles.header}>
          {statusText !== undefined && (
            <span className={styles.status} role="status" aria-live="polite">
              {statusText}
            </span>
          )}
          {showPercent && (
            <span className={styles.percent} aria-hidden="true">
              {String(whole)}%
            </span>
          )}
        </div>
      )}
      <Bracket
        className={styles.progress}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.floor(clamped)}
        aria-valuetext={`${String(whole)}%`}
      >
        <span className={styles.track}>
          <span className={styles.fill} />
        </span>
      </Bracket>
    </div>
  )
}
