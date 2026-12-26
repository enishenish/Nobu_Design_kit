import type { ComponentProps, ReactNode } from 'react'
import { Bracket } from '../Bracket/Bracket'
import styles from './Radio.module.css'

export type RadioProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: ReactNode
  detail?: ReactNode
}

export function Radio({
  label,
  detail,
  className,
  disabled = false,
  ...props
}: RadioProps) {
  return (
    <label
      className={[styles.row, className].filter(Boolean).join(' ')}
      data-disabled={disabled ? 'true' : undefined}
    >
      <input
        {...props}
        type="radio"
        disabled={disabled}
        className={styles.input}
      />
      <Bracket className={styles.radio}>
        <span className={styles.label}>{label}</span>
        {detail !== undefined && <span className={styles.detail}>{detail}</span>}
      </Bracket>
    </label>
  )
}
