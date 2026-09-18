import type { ReactNode } from 'react'
import styles from './ControlFrame.module.css'

export function ControlFrame({ children }: { children: ReactNode }) {
  return <span className={styles.frame}>{children}</span>
}
