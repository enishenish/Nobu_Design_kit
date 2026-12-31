export type SelectOption<T extends string = string> = {
  value: T
  label: string
  disabled?: boolean
}

export type DropdownPlacement = {
  top: number
  left: number
  width: number
  maxHeight: number
  placement: 'bottom' | 'top'
}

export type DropdownPlacementInput = {
  triggerTop: number
  triggerBottom: number
  triggerLeft: number
  triggerWidth: number
  viewportWidth: number
  viewportHeight: number
  optionCount: number
  itemHeight?: number
  gap?: number
  margin?: number
  maxListHeight?: number
}

export function findSelectedIndex<T extends string>(
  options: readonly SelectOption<T>[],
  value: T,
): number {
  return options.findIndex(option => option.value === value)
}

export function findEdgeEnabledIndex<T extends string>(
  options: readonly SelectOption<T>[],
  edge: 'first' | 'last',
): number {
  if (edge === 'first') {
    for (let i = 0; i < options.length; i += 1) {
      if (!options[i].disabled) return i
    }
    return -1
  }
  for (let i = options.length - 1; i >= 0; i -= 1) {
    if (!options[i].disabled) return i
  }
  return -1
}

export function findNextEnabledIndex<T extends string>(
  options: readonly SelectOption<T>[],
  currentIndex: number,
  direction: 1 | -1,
): number {
  if (options.length === 0) return -1
  if (currentIndex < 0 || currentIndex >= options.length) {
    return findEdgeEnabledIndex(options, direction === 1 ? 'first' : 'last')
  }
  for (let i = currentIndex + direction; i >= 0 && i < options.length; i += direction) {
    if (!options[i].disabled) return i
  }
  return options[currentIndex].disabled ? findEdgeEnabledIndex(options, direction === 1 ? 'first' : 'last') : currentIndex
}

export function findTypeaheadIndex<T extends string>(
  options: readonly SelectOption<T>[],
  query: string,
  startIndex: number,
): number {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery || options.length === 0) return -1
  const start = startIndex >= 0 && startIndex < options.length ? startIndex + 1 : 0
  for (let offset = 0; offset < options.length; offset += 1) {
    const idx = (start + offset) % options.length
    const option = options[idx]
    if (option.disabled) continue
    if (option.label.trim().toLowerCase().startsWith(normalizedQuery)) {
      return idx
    }
  }
  return -1
}

export function computeDropdownPlacement(input: DropdownPlacementInput): DropdownPlacement {
  const {
    triggerTop,
    triggerBottom,
    triggerLeft,
    triggerWidth,
    viewportWidth,
    viewportHeight,
    optionCount,
    itemHeight = 36,
    gap = 4,
    margin = 8,
    maxListHeight = 260,
  } = input

  const desiredHeight = Math.min(maxListHeight, Math.max(itemHeight, optionCount * itemHeight + 8))
  const spaceBelow = Math.max(0, viewportHeight - triggerBottom - gap - margin)
  const spaceAbove = Math.max(0, triggerTop - gap - margin)
  const placement: 'bottom' | 'top' =
    spaceBelow >= desiredHeight || spaceBelow >= spaceAbove ? 'bottom' : 'top'

  const availableSpace = placement === 'bottom' ? spaceBelow : spaceAbove
  const maxHeight = Math.max(80, Math.min(maxListHeight, availableSpace))
  const renderedHeight = Math.min(desiredHeight, maxHeight)

  const maxAllowedWidth = Math.max(120, viewportWidth - margin * 2)
  const width = Math.min(Math.max(triggerWidth, 160), maxAllowedWidth)
  const maxLeft = Math.max(margin, viewportWidth - margin - width)
  const left = Math.min(Math.max(margin, triggerLeft), maxLeft)

  const rawTop =
    placement === 'bottom'
      ? triggerBottom + gap
      : triggerTop - gap - renderedHeight
  const top = Math.max(margin, Math.min(rawTop, Math.max(margin, viewportHeight - margin - renderedHeight)))

  return { top, left, width, maxHeight, placement }
}
