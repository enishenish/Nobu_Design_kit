import type { ComponentProps, ReactNode } from 'react'
import styles from './Panel.module.css'

export type PanelDensity = 'compact' | 'comfortable'

type PanelSharedProps = {
  density?: PanelDensity
  header?: ReactNode
}

export type PanelProps = PanelSharedProps & (
  | ({ as?: 'div' } & ComponentProps<'div'>)
  | ({ as: 'section' } & ComponentProps<'section'>)
)

export function Panel({
  density = 'comfortable',
  header,
  className,
  children,
  ...props
}: PanelProps) {
  const classes = [styles.panel, styles[density], className].filter(Boolean).join(' ')
  const content = (
    <>
      {header && <div className={styles.header}>{header}</div>}
      <div className={styles.body}>{children}</div>
    </>
  )

  if (props.as === 'section') {
    const { as: _as, ...attributes } = props
    return <section {...attributes} className={classes}>{content}</section>
  }

  const { as: _as, ...attributes } = props
  return <div {...attributes} className={classes}>{content}</div>
}
