import { useId } from 'react'
import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { ControlFrame } from '../ControlFrame/ControlFrame'
import styles from './Field.module.css'

type SharedProps = {
  label: string
  hint?: string
  error?: string
}
type FieldProps = SharedProps & (
  | ({ as?: 'input' } & InputHTMLAttributes<HTMLInputElement>)
  | ({ as: 'textarea' } & TextareaHTMLAttributes<HTMLTextAreaElement>)
)

export function Field({ label, hint, error, id, className = '', ...props }: FieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const description = [
    props['aria-describedby'],
    hint && `${fieldId}-hint`,
    error && `${fieldId}-error`,
  ].filter(Boolean).join(' ') || undefined
  const common = {
    id: fieldId,
    className: className || undefined,
    'aria-describedby': description,
    'aria-invalid': error ? true : props['aria-invalid'],
  }
  let control
  if (props.as === 'textarea') {
    const { as: _as, ...attributes } = props
    control = <textarea {...attributes} {...common} />
  } else {
    const { as: _as, ...attributes } = props
    control = <input {...attributes} {...common} />
  }
  return (
    <div className={styles.field}>
      <label htmlFor={fieldId} className={styles.label}>
        <span>{label}</span>
        {props.disabled && (
          <span className={styles.disabledBadge}>
            <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="4" y="8" width="12" height="9" />
              <path d="M7 8V5a3 3 0 0 1 6 0v3M10 11v3" />
            </svg>
            変更不可
          </span>
        )}
      </label>
      <ControlFrame>{control}</ControlFrame>
      {hint && <p id={`${fieldId}-hint`} className={styles.hint}>{hint}</p>}
      {error && (
        <p id={`${fieldId}-error`} className={styles.error}>
          <span aria-hidden="true">! </span>{error}
        </p>
      )}
    </div>
  )
}
