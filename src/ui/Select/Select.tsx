import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type { KeyboardEvent, Ref } from 'react'
import { createPortal } from 'react-dom'
import {
  computeDropdownPlacement,
  findEdgeEnabledIndex,
  findNextEnabledIndex,
  findSelectedIndex,
  findTypeaheadIndex,
} from './selectState'
import type { DropdownPlacement, SelectOption } from './selectState'
import styles from './Select.module.css'

export type { SelectOption } from './selectState'

export type SelectProps<T extends string = string> = {
  options: readonly SelectOption<T>[]
  value: T
  onChange: (value: T) => void
  id?: string
  name?: string
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  className?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  ref?: Ref<HTMLButtonElement>
}

export function Select<T extends string = string>({
  options,
  value,
  onChange,
  id,
  name,
  placeholder,
  disabled = false,
  invalid = false,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ref,
}: SelectProps<T>) {
  const generatedId = useId()
  const controlId = id ?? generatedId
  const listboxId = `${controlId}-listbox`
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [placement, setPlacement] = useState<DropdownPlacement | null>(null)

  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const popupRef = useRef<HTMLDivElement | null>(null)
  const optionRefs = useRef<Array<HTMLLIElement | null>>([])
  const typeaheadBufferRef = useRef('')
  const typeaheadTimerRef = useRef<number | null>(null)

  const selectedIndex = findSelectedIndex(options, value)
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined

  const setTriggerRef = useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node
      if (typeof ref === 'function') {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    },
    [ref],
  )

  const updatePlacement = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    setPlacement(
      computeDropdownPlacement({
        triggerTop: rect.top,
        triggerBottom: rect.bottom,
        triggerLeft: rect.left,
        triggerWidth: rect.width,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        optionCount: options.length,
      }),
    )
  }, [options.length])

  const closeMenu = useCallback(() => {
    setOpen(false)
    setActiveIndex(-1)
  }, [])

  const openMenu = useCallback(
    (edgePreference?: 'first' | 'last') => {
      if (disabled || options.length === 0) return
      let initialIndex: number
      if (edgePreference) {
        initialIndex = findEdgeEnabledIndex(options, edgePreference)
      } else if (selectedIndex >= 0 && !options[selectedIndex].disabled) {
        initialIndex = selectedIndex
      } else {
        initialIndex = findEdgeEnabledIndex(options, 'first')
      }
      updatePlacement()
      setActiveIndex(initialIndex)
      setOpen(true)
    },
    [disabled, options, selectedIndex, updatePlacement],
  )

  const commitOption = useCallback(
    (nextValue: T) => {
      if (nextValue !== value) {
        onChange(nextValue)
      }
      closeMenu()
      triggerRef.current?.focus({ preventScroll: true })
    },
    [closeMenu, onChange, value],
  )

  useLayoutEffect(() => {
    if (!open) return
    updatePlacement()
  }, [open, updatePlacement])

  useEffect(() => {
    if (!open || activeIndex < 0) return
    optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (triggerRef.current?.contains(target)) return
      if (popupRef.current?.contains(target)) return
      closeMenu()
    }

    const handleViewportChange = (event: Event) => {
      if (event.type === 'scroll' && event.target instanceof Node && popupRef.current?.contains(event.target)) {
        return
      }
      updatePlacement()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('resize', handleViewportChange)
    window.addEventListener('scroll', handleViewportChange, true)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('resize', handleViewportChange)
      window.removeEventListener('scroll', handleViewportChange, true)
    }
  }, [closeMenu, open, updatePlacement])

  useEffect(() => {
    return () => {
      if (typeaheadTimerRef.current !== null) {
        window.clearTimeout(typeaheadTimerRef.current)
      }
    }
  }, [])

  const runTypeahead = (key: string, selectOnClosed: boolean) => {
    if (typeaheadTimerRef.current !== null) {
      window.clearTimeout(typeaheadTimerRef.current)
    }
    const nextQuery = `${typeaheadBufferRef.current}${key}`
    typeaheadBufferRef.current = nextQuery
    typeaheadTimerRef.current = window.setTimeout(() => {
      typeaheadBufferRef.current = ''
      typeaheadTimerRef.current = null
    }, 500)

    const baseIndex = open ? activeIndex : selectedIndex
    const matchIndex = findTypeaheadIndex(options, nextQuery, baseIndex)
    if (matchIndex < 0) return
    if (open) {
      setActiveIndex(matchIndex)
    } else if (selectOnClosed) {
      const matched = options[matchIndex]
      if (!matched.disabled && matched.value !== value) {
        onChange(matched.value)
      }
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return

    if (!open) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
        event.preventDefault()
        openMenu()
        return
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        openMenu('last')
        return
      }
      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault()
        runTypeahead(event.key, true)
      }
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex(current => findNextEnabledIndex(options, current, 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex(current => findNextEnabledIndex(options, current, -1))
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(findEdgeEnabledIndex(options, 'first'))
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(findEdgeEnabledIndex(options, 'last'))
        break
      case 'Enter':
      case ' ': {
        event.preventDefault()
        const activeOption = activeIndex >= 0 ? options[activeIndex] : undefined
        if (activeOption && !activeOption.disabled) {
          commitOption(activeOption.value)
        } else {
          closeMenu()
        }
        break
      }
      case 'Escape':
        event.preventDefault()
        closeMenu()
        break
      case 'Tab':
        closeMenu()
        break
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault()
          runTypeahead(event.key, false)
        }
    }
  }

  const optionId = (index: number) => `${controlId}-option-${String(index)}`

  return (
    <div className={[styles.root, open && styles.open, className].filter(Boolean).join(' ')}>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
      <div
        className={styles.triggerFrame}
        data-open={open ? 'true' : undefined}
        data-invalid={invalid ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
      >
        <button
          ref={setTriggerRef}
          type="button"
          id={controlId}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-invalid={invalid || undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          disabled={disabled}
          className={styles.trigger}
          onClick={() => {
            if (open) {
              closeMenu()
            } else {
              openMenu()
            }
          }}
          onKeyDown={handleKeyDown}
        >
          <span className={[styles.valueText, !selectedOption && styles.placeholder].filter(Boolean).join(' ')}>
            {selectedOption ? selectedOption.label : (placeholder ?? '')}
          </span>
          <span className={styles.chevron} aria-hidden="true" />
        </button>
      </div>
      {typeof document !== 'undefined' && open && placement && createPortal(
        <div
          ref={popupRef}
          className={styles.popup}
          data-placement={placement.placement}
          style={{
            top: `${String(placement.top)}px`,
            left: `${String(placement.left)}px`,
            width: `${String(placement.width)}px`,
          }}
        >
          <ul
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            className={styles.listbox}
            style={{ maxHeight: `${String(placement.maxHeight)}px` }}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value
              const isActive = index === activeIndex
              return (
                <li
                  key={option.value}
                  ref={node => {
                    optionRefs.current[index] = node
                  }}
                  id={optionId(index)}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  data-active={isActive ? 'true' : undefined}
                  className={styles.option}
                  onMouseDown={event => event.preventDefault()}
                  onMouseMove={() => {
                    if (!option.disabled && activeIndex !== index) {
                      setActiveIndex(index)
                    }
                  }}
                  onClick={() => {
                    if (!option.disabled) {
                      commitOption(option.value)
                    }
                  }}
                >
                  <span className={styles.optionLabel}>{option.label}</span>
                  {isSelected && <span className={styles.checkMark} aria-hidden="true">✓</span>}
                </li>
              )
            })}
          </ul>
        </div>,
        document.body,
      )}
    </div>
  )
}
