import { useEffect, useLayoutEffect, useRef } from 'react'
import { Button } from '../../../ui/Button/Button'
import { Field } from '../../../ui/Field/Field'
import { Status } from '../../../ui/Status/Status'
import { failureText, keyboardHint, sendLabels } from '../chatContent'
import type { ChatChannelState, ChatScenario } from '../chatTypes'
import styles from './MessageComposer.module.css'

type Props = { channel: ChatChannelState; channelName: string; scenario: ChatScenario; onChange: (value: string) => void; onSubmit: () => void }

export function MessageComposer({ channel, channelName, scenario, onChange, onSubmit }: Props) {
  const form = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const composing = useRef(false)
  const restoreFocus = useRef(false)
  const wasPending = useRef(false)
  const pending = channel.send.status === 'pending'
  const failed = channel.send.status === 'failed'
  const hasDraft = channel.draft.trim().length > 0

  useEffect(() => {
    if (!pending) return
    const cancelIfOutside = (event: Event) => {
      if (event.target instanceof Node && !form.current?.contains(event.target)) restoreFocus.current = false
    }
    const cancelRestore = () => { restoreFocus.current = false }
    document.addEventListener('focusin', cancelIfOutside)
    document.addEventListener('pointerdown', cancelIfOutside)
    document.addEventListener('keydown', cancelRestore, true)
    document.addEventListener('wheel', cancelRestore, { passive: true })
    return () => {
      document.removeEventListener('focusin', cancelIfOutside)
      document.removeEventListener('pointerdown', cancelIfOutside)
      document.removeEventListener('keydown', cancelRestore, true)
      document.removeEventListener('wheel', cancelRestore)
    }
  }, [pending])

  useLayoutEffect(() => {
    if (wasPending.current && !pending) {
      if (
        restoreFocus.current
        && (document.activeElement === document.body || form.current?.contains(document.activeElement))
      ) {
        input.current?.focus({ preventScroll: true })
      }
      restoreFocus.current = false
    }
    wasPending.current = pending
  }, [pending])

  function submit() {
    if (pending || composing.current || !hasDraft) return
    restoreFocus.current = form.current?.contains(document.activeElement) ?? false
    onSubmit()
  }

  return (
    <form ref={form} className={styles.composer} onSubmit={event => { event.preventDefault(); submit() }}>
      <Field as="textarea" ref={input} id="chat-message" label={`# ${channelName}へメッセージ`}
        rows={3} value={channel.draft} disabled={pending}
        hint={pending ? '送信中は編集できません。チャンネルの切り替えは利用できます。' : keyboardHint}
        aria-describedby={failed ? 'chat-send-error' : undefined}
        onChange={event => onChange(event.target.value)}
        onCompositionStart={() => { composing.current = true }}
        onCompositionEnd={() => { composing.current = false }}
        onKeyDown={event => {
          if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return
          if (event.nativeEvent.isComposing || composing.current) return
          event.preventDefault()
          if (!event.repeat) submit()
        }} />
      {failed && <p id="chat-send-error" className={styles.error}><Status tone="danger">{failureText}</Status></p>}
      <p className={styles.announcement} role="status" aria-atomic="true">{pending ? `# ${channelName}へ送信中です。` : ''}</p>
      <div className={styles.actions}>
        <p className={styles.note}>{scenario === 'send-error' ? 'このシナリオでは新規送信が初回に失敗し、再試行で成功します。' : 'サンプルの会話です。入力内容は保存されません。'}</p>
        <Button
          type="submit"
          variant="primary"
          busy={pending}
          busyLabel={sendLabels.pending}
          disabled={!hasDraft}
          className={styles.submitButton}
        >
          {sendLabels[channel.send.status]} <span aria-hidden="true">↗</span>
        </Button>
      </div>
    </form>
  )
}
