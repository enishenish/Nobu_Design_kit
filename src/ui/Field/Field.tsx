import { useId } from 'react'
import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'
import styles from './Field.module.css'

type SharedProps = { label: string; hint?: string; error?: string }
type FieldProps = SharedProps & (
  | ({ as?: 'input' } & InputHTMLAttributes<HTMLInputElement>)
  | ({ as: 'textarea' } & TextareaHTMLAttributes<HTMLTextAreaElement>)
)

export function Field({ label, hint, error, id, className = '', ...props }: FieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const description = [props['aria-describedby'], hint && `${fieldId}-hint`, error && `${fieldId}-error`].filter(Boolean).join(' ') || undefined
  const common = {
    id: fieldId,
    className: `${styles.control} ${className}`,
    'aria-describedby': description,
    'aria-invalid': error ? true : props['aria-invalid'],
  }
  let control
  if (props.as === 'textarea') {
    const { as, ...attributes } = props
    control = <textarea {...attributes} {...common} data-control={as} />
  } else {
    const { as, ...attributes } = props
    control = <input {...attributes} {...common} data-control={as ?? 'input'} />
  }
  return (
    <div className={styles.field}>
      <label htmlFor={fieldId} className={styles.label}>{label}</label>
      {control}
      {hint && <p id={`${fieldId}-hint`} className={styles.hint}>{hint}</p>}
      {error && <p id={`${fieldId}-error`} className={styles.error}><span aria-hidden="true">! </span>{error}</p>}
    </div>
  )
}
