import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../../../ui/Button/Button'
import type { ChatMessage } from '../chatTypes'
import styles from './MessageList.module.css'

export type ScrollPosition = { top: number; atEnd: boolean }
type Props = { messages: ChatMessage[]; channelName: string; position?: ScrollPosition; onPosition: (value: ScrollPosition) => void }

export function MessageList({ messages, channelName, position, onPosition }: Props) {
  const list = useRef<HTMLDivElement>(null)
  const [restoredTop] = useState<number | null>(() => (position && !position.atEnd ? position.top : null))
  const [atEnd, setAtEnd] = useState(position?.atEnd ?? true)
  const followEnd = useRef(position?.atEnd ?? true)
  const latestPosition = useRef<ScrollPosition>(position ?? { top: 0, atEnd: true })
  const onPositionRef = useRef(onPosition)
  const empty = messages.length === 0

  useEffect(() => {
    onPositionRef.current = onPosition
  }, [onPosition])

  useEffect(() => {
    return () => {
      onPositionRef.current(latestPosition.current)
    }
  }, [])

  useLayoutEffect(() => {
    const element = list.current
    if (element && restoredTop !== null) {
      element.scrollTop = restoredTop
    }
  }, [restoredTop])

  useLayoutEffect(() => {
    const element = list.current
    if (element && followEnd.current) {
      element.scrollTop = element.scrollHeight
      latestPosition.current = { top: element.scrollTop, atEnd: true }
    }
  }, [messages])

  useEffect(() => {
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      if (followEnd.current) {
        element.scrollTop = element.scrollHeight
        latestPosition.current = { top: element.scrollTop, atEnd: true }
      }
    })
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    return () => observer.disconnect()
  }, [empty])

  function goToLatest() {
    const element = list.current
    if (!element) return
    followEnd.current = true
    element.scrollTop = element.scrollHeight
    latestPosition.current = { top: element.scrollTop, atEnd: true }
    setAtEnd(true)
    element.focus({ preventScroll: true })
  }

  return (
    <div className={styles.conversation}>
      <div ref={list} className={styles.viewport} role="region" tabIndex={0}
        aria-label={`${channelName}の会話（UTC）`} onScroll={event => {
          const element = event.currentTarget
          const next = element.scrollHeight - element.clientHeight - element.scrollTop < 24
          followEnd.current = next
          latestPosition.current = { top: element.scrollTop, atEnd: next }
          setAtEnd(current => (current === next ? current : next))
        }}>
        {empty ? (
          <div className={styles.empty}><p>まだメッセージはありません。</p><p>最初のひとことを書いてみましょう。</p></div>
        ) : (
          <ol className={styles.messages}>
            {messages.map(message => (
              <li key={message.id} className={styles.message}>
                <div className={styles.meta}>
                  <strong>{message.author}</strong>
                  <time dateTime={message.timestamp} title={message.timestamp}>{message.timestamp.slice(11, 16)} UTC</time>
                </div>
                <p className={styles.body}>{message.body}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
      {!atEnd && <div className={styles.latest}><Button onClick={goToLatest}>最新メッセージへ <span aria-hidden="true">↓</span></Button></div>}
    </div>
  )
}
