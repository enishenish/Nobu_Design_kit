import { useEffect, useRef, useState } from 'react'

type GallerySelection = 'preview' | 'delete' | 'longLabel' | 'panel'
export type GalleryResult = 'idle' | 'saving' | 'saved' | GallerySelection

type DemoState = {
  isSaving: boolean
  result: GalleryResult
}

const saveDelayMs = 600

export function useGalleryDemo() {
  const [state, setState] = useState<DemoState>({ isSaving: false, result: 'idle' })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current)
  }, [])

  function save() {
    if (timer.current !== null) return

    setState({ isSaving: true, result: 'saving' })
    timer.current = setTimeout(() => {
      timer.current = null
      setState({ isSaving: false, result: 'saved' })
    }, saveDelayMs)
  }

  function select(result: GallerySelection) {
    setState(current => ({ ...current, result }))
  }

  return { ...state, save, select }
}
