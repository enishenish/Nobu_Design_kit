import type { ComponentProps } from 'react'
import styles from './ControlFrame.module.css'

export type ControlFrameProps = ComponentProps<'span'>

export function ControlFrame({ className, children, ...props }: ControlFrameProps) {
  return (
    <span {...props} className={[styles.frame, className].filter(Boolean).join(' ')}>
      {children}
    </span>
  )
}
