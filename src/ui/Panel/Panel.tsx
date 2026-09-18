import type { HTMLAttributes, ReactNode } from 'react'
import styles from './Panel.module.css'

type PanelProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section'
  density?: 'compact' | 'comfortable'
  header?: ReactNode
}

export function Panel({
  as: Tag = 'div',
  density = 'comfortable',
  header,
  className = '',
  children,
  ...props
}: PanelProps) {
  return (
    <Tag {...props} className={`${styles.panel} ${styles[density]} ${className}`}>
      {header && <div className={styles.header}>{header}</div>}
      <div className={styles.body}>{children}</div>
    </Tag>
  )
}
