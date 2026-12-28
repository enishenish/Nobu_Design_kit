import { useId } from 'react'
import type { CSSProperties, ComponentProps } from 'react'
import { Bracket } from '../Bracket/Bracket'
import styles from './Slider.module.css'

export type SliderProps = Omit<ComponentProps<'input'>, 'type' | 'value'> & {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  unit?: string
  valueDisplay?: string
  showTicks?: boolean
  tickLabels?: readonly string[]
}

const defaultTickLabels = ['0', '25', '50', '75', '100'] as const

export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '%',
  valueDisplay,
  showTicks = true,
  tickLabels = defaultTickLabels,
  id,
  disabled = false,
  className,
  style,
  'aria-valuetext': ariaValueText,
  ...props
}: SliderProps) {
  const generatedId = useId()
  const sliderId = id ?? generatedId
  const span = max - min
  const ratio = span > 0 ? Math.max(0, Math.min(100, ((value - min) / span) * 100)) : 0
  const percentText = ariaValueText ?? valueDisplay ?? `${String(value)}${unit}`
  const sliderStyle = { ...style, '--slider-value': `${String(ratio)}%` } as CSSProperties

  return (
    <div
      className={[styles.wrapper, className].filter(Boolean).join(' ')}
      style={sliderStyle}
      data-disabled={disabled ? 'true' : undefined}
    >
      <div className={styles.header}>
        <label htmlFor={sliderId} className={styles.label}>{label}</label>
        <output htmlFor={sliderId} className={styles.output} aria-live="off">
          {valueDisplay !== undefined ? (
            <span className={styles.outputText}>{valueDisplay}</span>
          ) : (
            <>
              <span>{String(value)}</span>
              {unit && <span className={styles.outputUnit}>{unit}</span>}
            </>
          )}
        </output>
      </div>
      <div className={styles.slider}>
        <input
          {...props}
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-valuetext={ariaValueText ?? percentText}
          className={styles.input}
        />
        <Bracket className={styles.track} aria-hidden="true">
          <div className={styles.axis}>
            <span className={styles.current} />
            <span className={styles.grip} />
            {showTicks && (
              <div className={styles.ticks}>
                {Array.from({ length: 21 }, (_, index) => (
                  <span
                    key={index}
                    className={index % 5 === 0 ? styles.tickMajor : styles.tick}
                  />
                ))}
              </div>
            )}
            {tickLabels.length > 0 && (
              <div className={styles.labels}>
                {tickLabels.map((tickLabel, index) => (
                  <span key={`${tickLabel}-${String(index)}`} className={styles.tickLabel}>{tickLabel}</span>
                ))}
              </div>
            )}
          </div>
        </Bracket>
      </div>
    </div>
  )
}
