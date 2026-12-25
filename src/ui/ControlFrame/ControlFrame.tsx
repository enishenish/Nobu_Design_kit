import type { ReactNode } from 'react'
import styles from './ControlFrame.module.css'

export type ControlFrameProps = {
  className?: string
  children: ReactNode
}

export function ControlFrame({ className, children }: ControlFrameProps) {
  return <span className={[styles.frame, className].filter(Boolean).join(' ')}>{children}</span>
}
