import { useState } from 'react'
import { Panel } from '../../../ui/Panel/Panel'
import { Status } from '../../../ui/Status/Status'
import { ChannelList } from '../ChannelList/ChannelList'
import { MessageList } from '../MessageList/MessageList'
import type { ScrollPosition } from '../MessageList/MessageList'
import { MessageComposer } from '../MessageComposer/MessageComposer'
import { channelDescriptions } from '../chatContent'
import type { ChannelId, ChatScenario } from '../chatTypes'
import { useChat } from '../useChat'
import styles from './ChatScreen.module.css'

type Props = { scenario: ChatScenario; channelId: ChannelId; onChannelChange: (channel: ChannelId) => void }

export function ChatScreen({ scenario, channelId, onChannelChange }: Props) {
  const { state, changeDraft, submit } = useChat(scenario, channelId)
  const [positions, setPositions] = useState<Partial<Record<ChannelId, ScrollPosition>>>({})
  const channel = state.channels[channelId]
  const result = state.lastResult
  const failureChannel = result?.outcome === 'failed' && state.channels[result.channelId].send.status === 'failed'
    ? result.channelId : !result && scenario === 'send-error' && state.channels.design.send.status === 'failed' ? 'design' : null
  const status = result?.outcome === 'sent' ? `# ${result.channelId}へ送信しました。` : ''

  return (
    <Panel density="comfortable" className={styles.panel}>
      <div className={styles.layout}>
        <ChannelList channelId={channelId} channels={state.channels} onChange={onChannelChange} />
        <section className={styles.chat} aria-labelledby="chat-channel-title">
          <header className={styles.header}>
            <div><h2 id="chat-channel-title"><span aria-hidden="true"># </span>{channelId}</h2><p>{channelDescriptions[channelId]}</p></div>
            <Status tone="success">接続済み（モック）</Status>
          </header>
          <MessageList key={`${channelId}/messages`} channelName={channelId} messages={channel.messages} position={positions[channelId]}
            onPosition={value => setPositions(current => {
              const previous = current[channelId]
              return previous?.top === value.top && previous.atEnd === value.atEnd ? current : { ...current, [channelId]: value }
            })} />
          <MessageComposer key={`${channelId}/composer`} channelName={channelId} channel={channel} scenario={scenario} onChange={changeDraft} onSubmit={submit} />
          <div className={styles.notifications}>
            <p role="status" aria-atomic="true"><span key={`status-${String(result?.sequence ?? 0)}`}>{status}</span></p>
            <p role="alert" aria-atomic="true"><span key={`error-${String(result?.sequence ?? 0)}`}>{failureChannel ? `# ${failureChannel}への送信に失敗しました。本文は保持されています。` : ''}</span></p>
          </div>
        </section>
      </div>
    </Panel>
  )
}
