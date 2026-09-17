import type { HTMLAttributes } from 'react'
import styles from './Panel.module.css'

type PanelProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section'
  density?: 'compact' | 'comfortable'
}

export function Panel({ as: Tag = 'div', density = 'comfortable', className = '', children, ...props }: PanelProps) {
  return <Tag {...props} className={`${styles.panel} ${styles[density]} ${className}`}>{children}</Tag>
}
