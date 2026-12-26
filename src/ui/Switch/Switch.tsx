import type { ComponentProps, ReactNode } from 'react'
import { Bracket } from '../Bracket/Bracket'
import styles from './Switch.module.css'

export type SwitchProps = Omit<ComponentProps<'input'>, 'type' | 'role'> & {
  label: ReactNode
  onLabel?: string
  offLabel?: string
  locked?: boolean
}

export function Switch({
  label,
  onLabel = 'ON',
  offLabel = 'OFF',
  locked = false,
  disabled = false,
  className,
  ...props
}: SwitchProps) {
  const isDisabled = disabled || locked

  return (
    <label
      className={[styles.switch, className].filter(Boolean).join(' ')}
      data-disabled={isDisabled ? 'true' : undefined}
    >
      <input
        {...props}
        type="checkbox"
        role="switch"
        disabled={isDisabled}
        className={styles.input}
      />
      <span className={styles.title}>
        <span>{label}</span>
        {isDisabled && (
          <svg className={styles.lockIcon} viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="4" y="8" width="12" height="9" />
            <path d="M7 8V5a3 3 0 0 1 6 0v3M10 11v3" />
          </svg>
        )}
      </span>
      <span className={styles.state} aria-hidden="true">
        <span className={styles.stateOn}>{onLabel}</span>
        <span className={styles.stateOff}>{offLabel}</span>
      </span>
      <Bracket className={styles.wire} aria-hidden="true">
        <span className={styles.thumb} />
      </Bracket>
    </label>
  )
}
