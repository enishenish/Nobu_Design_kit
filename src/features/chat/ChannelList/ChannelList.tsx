import { Button } from '../../../ui/Button/Button'
import { ControlFrame } from '../../../ui/ControlFrame/ControlFrame'
import { channelIds, isChannelId } from '../chatTypes'
import type { ChannelId, ChatState } from '../chatTypes'
import styles from './ChannelList.module.css'

type Props = { channelId: ChannelId; channels: ChatState['channels']; onChange: (id: ChannelId) => void }

function UnreadBadge({ count }: { count: number }) {
  return (
    <span className={styles.unread}>
      <span className={styles.bracket} aria-hidden="true">›</span>
      <span>未読 <strong>{count}</strong></span>
      <span className={styles.bracket} aria-hidden="true">‹</span>
    </span>
  )
}

export function ChannelList({ channelId, channels, onChange }: Props) {
  const totalUnread = channelIds.reduce((total, id) => total + (id === channelId ? 0 : channels[id].unread), 0)
  const detail = (id: ChannelId) => {
    const channel = channels[id]
    const unread = id === channelId ? 0 : channel.unread
    return [unread > 0 ? `未読 ${String(unread)}` : '未読なし',
      channel.send.status === 'pending' ? '送信中' : channel.send.status === 'failed' ? '送信失敗' : ''].filter(Boolean).join(' / ')
  }
  return (
    <aside className={styles.channels} aria-label="チャンネル">
      <div className={styles.wide}>
        <h2 className={styles.heading}>チャンネル</h2>
        <ul className={styles.list}>
          {channelIds.map(id => {
            const selected = id === channelId
            const channel = channels[id]
            return (
              <li key={id}>
                <Button
                  variant={selected ? 'primary' : 'secondary'}
                  appearance={selected ? 'outlined' : 'quiet'}
                  aria-current={selected ? 'true' : undefined}
                  onClick={() => onChange(id)}
                  className={styles.channel}
                >
                  <span className={styles.channelContent}>
                    <span className={styles.name}><span aria-hidden="true"># </span>{id}</span>
                    <span className={styles.detail}>
                      {!selected && channel.unread > 0
                        ? <UnreadBadge count={channel.unread} />
                        : <span>{selected ? '選択中 · 未読なし' : '未読なし'}</span>}
                      {channel.send.status !== 'idle' && (
                        <span>{channel.send.status === 'pending' ? '送信中' : '送信失敗'}</span>
                      )}
                    </span>
                  </span>
                </Button>
              </li>
            )
          })}
        </ul>
        <p className={styles.note}>架空のチャンネルと会話です。</p>
      </div>
      <div className={styles.narrow}>
        <div className={`${styles.heading} ${styles.narrowHeading}`}>
          <label htmlFor="chat-channel-select">チャンネル</label>
          {totalUnread > 0 && <UnreadBadge count={totalUnread} />}
        </div>
        <ControlFrame>
          <select id="chat-channel-select" value={channelId} onChange={event => {
            if (isChannelId(event.target.value)) onChange(event.target.value)
          }}>
            {channelIds.map(id => <option key={id} value={id}># {id} — {detail(id)}</option>)}
          </select>
        </ControlFrame>
      </div>
    </aside>
  )
}
