import { Button } from '../../../ui/Button/Button'
import { Select } from '../../../ui/Select/Select'
import { channelSendStatusLabels } from '../chatContent'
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
  const items = channelIds.map(id => {
    const selected = id === channelId
    const channel = channels[id]
    const unread = selected ? 0 : channel.unread
    const statusLabel = channelSendStatusLabels[channel.send.status]
    const detailText = [unread > 0 ? `未読 ${String(unread)}` : '未読なし', statusLabel]
      .filter(Boolean)
      .join(' / ')
    return { id, selected, unread, statusLabel, detailText }
  })
  const totalUnread = items.reduce((total, item) => total + item.unread, 0)

  return (
    <aside className={styles.channels} aria-label="チャンネル">
      <div className={styles.wide}>
        <h2 className={styles.heading}>チャンネル</h2>
        <ul className={styles.list}>
          {items.map(({ id, selected, unread, statusLabel }) => (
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
                    {unread > 0
                      ? <UnreadBadge count={unread} />
                      : <span>{selected ? '選択中 · 未読なし' : '未読なし'}</span>}
                    {statusLabel && <span>{statusLabel}</span>}
                  </span>
                </span>
              </Button>
            </li>
          ))}
        </ul>
        <p className={styles.note}>架空のチャンネルと会話です。</p>
      </div>
      <div className={styles.narrow}>
        <div className={`${styles.heading} ${styles.narrowHeading}`}>
          <label id="chat-channel-select-label" htmlFor="chat-channel-select">チャンネル</label>
          {totalUnread > 0 && <UnreadBadge count={totalUnread} />}
        </div>
        <Select
          id="chat-channel-select"
          aria-labelledby="chat-channel-select-label"
          options={items.map(({ id, detailText }) => ({ value: id, label: `# ${id} — ${detailText}` }))}
          value={channelId}
          onChange={value => {
            if (isChannelId(value)) onChange(value)
          }}
        />
      </div>
    </aside>
  )
}
