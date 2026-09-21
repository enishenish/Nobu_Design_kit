import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger'
  appearance?: 'outlined' | 'quiet'
  busy?: boolean
  busyLabel?: string
}

export function Button({
  variant = 'secondary',
  appearance = 'outlined',
  busy = false,
  busyLabel = '処理中…',
  disabled = false,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={[styles.button, styles[variant], appearance === 'quiet' && styles.quiet, className].filter(Boolean).join(' ')}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
    >
      <span className={styles.content}>{busy ? busyLabel : children}</span>
    </button>
  )
}
