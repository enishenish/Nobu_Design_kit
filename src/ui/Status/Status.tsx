import type { ComponentProps } from 'react'
import styles from './Status.module.css'

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export type StatusProps = ComponentProps<'span'> & {
  tone?: StatusTone
}

const symbols: Record<StatusTone, string> = {
  success: '✓',
  warning: '!',
  danger: '×',
  info: 'i',
  neutral: '—',
}

export function Status({ tone = 'neutral', className, children, ...props }: StatusProps) {
  return (
    <span {...props} className={[styles.status, styles[tone], className].filter(Boolean).join(' ')}>
      <span className={styles.symbol} aria-hidden="true">{symbols[tone]}</span>
      {children}
    </span>
  )
}
