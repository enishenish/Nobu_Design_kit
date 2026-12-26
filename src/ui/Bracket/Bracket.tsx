import type { ComponentProps } from 'react'
import styles from './Bracket.module.css'

export type BracketProps = ComponentProps<'span'>

export function Bracket({ className, children, ...props }: BracketProps) {
  return (
    <span {...props} className={[styles.bracket, className].filter(Boolean).join(' ')}>
      {children}
    </span>
  )
}
