import type { HTMLAttributes } from 'react'
import styles from './Status.module.css'

type StatusProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral'
}
const symbols = { success: '✓', warning: '!', danger: '×', info: 'i', neutral: '—' }

export function Status({ tone = 'neutral', className = '', children, ...props }: StatusProps) {
  return (
    <span {...props} className={`${styles.status} ${styles[tone]} ${className}`}>
      <span className={styles.symbol} aria-hidden="true">{symbols[tone]}</span>
      {children}
    </span>
  )
}
