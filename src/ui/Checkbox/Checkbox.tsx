import type { ComponentProps, ReactNode } from 'react'
import { Bracket } from '../Bracket/Bracket'
import styles from './Checkbox.module.css'

export type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: ReactNode
  indeterminate?: boolean
  boxClassName?: string
}

export function Checkbox({
  label,
  indeterminate = false,
  boxClassName,
  className,
  disabled = false,
  ref,
  ...props
}: CheckboxProps) {
  const assignRef = (node: HTMLInputElement | null) => {
    if (node) {
      node.indeterminate = indeterminate
    }
    if (typeof ref === 'function') {
      ref(node)
    } else if (ref) {
      ref.current = node
    }
  }

  return (
    <label
      className={[styles.row, className].filter(Boolean).join(' ')}
      data-disabled={disabled ? 'true' : undefined}
    >
      <input
        {...props}
        ref={assignRef}
        type="checkbox"
        disabled={disabled}
        className={styles.input}
      />
      <Bracket className={[styles.box, boxClassName].filter(Boolean).join(' ')} aria-hidden="true">
        <span className={styles.mark} />
      </Bracket>
      <span className={styles.label}>{label}</span>
    </label>
  )
}
