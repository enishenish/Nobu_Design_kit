import { Button } from '../../../ui/Button/Button'
import { Panel } from '../../../ui/Panel/Panel'
import { resolveWorkLink } from '../portfolioState'
import type { PortfolioWork } from '../portfolioTypes'
import styles from './WorkCard.module.css'

type WorkCardProps = {
  work: PortfolioWork
  expanded: boolean
  onToggleExpand: (workId: string) => void
}

export function WorkCard({ work, expanded, onToggleExpand }: WorkCardProps) {
  const detailId = `${work.id}-details`
  const resolvedLink = resolveWorkLink(work.link)

  return (
    <Panel
      as="div"
      density="comfortable"
      className={styles.card}
      header={
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.code}>{work.code}</span>
            <span className={styles.category}>{work.category}</span>
          </div>
          <span className={styles.period}>{work.period}</span>
        </div>
      }
    >
      <div className={styles.content}>
        <h3 className={styles.title}>{work.title}</h3>
        <p className={styles.summary}>{work.summary}</p>

        <ul className={styles.tagList} aria-label="タグ">
          {work.tags.map(tag => (
            <li key={tag} className={styles.tagItem}>{tag}</li>
          ))}
        </ul>

        <div className={styles.actions}>
          <Button
            variant="secondary"
            aria-expanded={expanded}
            aria-controls={detailId}
            onClick={() => onToggleExpand(work.id)}
            className={styles.detailButton}
          >
            {expanded ? '詳細を閉じる' : '詳細を見る'}
          </Button>

          {resolvedLink.kind === 'external' ? (
            <a
              href={resolvedLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.externalLink}
            >
              {resolvedLink.label} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className={styles.linkPending}>{resolvedLink.label}</span>
          )}
        </div>

        {expanded && (
          <div id={detailId} className={styles.details}>
            <p className={styles.role}>{work.role}</p>
            <p className={styles.detailBody}>{work.details}</p>
          </div>
        )}
      </div>
    </Panel>
  )
}
