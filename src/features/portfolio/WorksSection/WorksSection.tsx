import type { RefObject } from 'react'
import { Button } from '../../../ui/Button/Button'
import { WorkCard } from '../WorkCard/WorkCard'
import { allTagFilter, allTagLabel } from '../portfolioContent'
import type { PortfolioWork } from '../portfolioTypes'
import styles from './WorksSection.module.css'

type WorksSectionProps = {
  sectionRef: RefObject<HTMLElement | null>
  works: readonly PortfolioWork[]
  totalCount: number
  tags: readonly string[]
  selectedTag: string
  expandedIds: readonly string[]
  onSelectTag: (tag: string) => void
  onToggleExpand: (workId: string) => void
}

export function WorksSection({
  sectionRef,
  works,
  totalCount,
  tags,
  selectedTag,
  expandedIds,
  onSelectTag,
  onToggleExpand,
}: WorksSectionProps) {
  return (
    <section
      ref={sectionRef}
      id="portfolio-works"
      tabIndex={-1}
      aria-labelledby="portfolio-works-title"
      className={styles.section}
    >
      <div className={styles.header}>
        <div>
          <h2 id="portfolio-works-title" className={styles.title}>作品一覧（サンプル）</h2>
          <p className={styles.subtitle}>外部リンク未設定の項目はダミー URL へ飛ばさず、準備中として表示します。</p>
        </div>
        <p className={styles.count}>
          表示中: <strong>{works.length}</strong> / {totalCount} 件
        </p>
      </div>

      {totalCount > 0 && tags.length > 0 && (
        <div className={styles.tagFilter} role="group" aria-label="タグで絞り込み">
          <Button
            variant={selectedTag === allTagFilter ? 'primary' : 'secondary'}
            aria-pressed={selectedTag === allTagFilter}
            onClick={() => onSelectTag(allTagFilter)}
            className={styles.tagButton}
          >
            {allTagLabel}
          </Button>
          {tags.map(tag => {
            const active = selectedTag === tag
            return (
              <Button
                key={tag}
                variant={active ? 'primary' : 'secondary'}
                aria-pressed={active}
                onClick={() => onSelectTag(tag)}
                className={styles.tagButton}
              >
                {tag}
              </Button>
            )
          })}
        </div>
      )}

      {totalCount === 0 ? (
        <div className={styles.emptyBox} role="status">
          <p>公開中のサンプル作品はありません（0件）。確認用設定で標準または長文シナリオを選ぶと作品一覧を確認できます。</p>
        </div>
      ) : works.length === 0 ? (
        <div className={styles.emptyBox} role="status">
          <p>選択したタグに一致する作品はありません。</p>
          <Button variant="secondary" onClick={() => onSelectTag(allTagFilter)}>
            すべての作品を表示
          </Button>
        </div>
      ) : (
        <div className={styles.grid}>
          {works.map(work => (
            <WorkCard
              key={work.id}
              work={work}
              expanded={expandedIds.includes(work.id)}
              onToggleExpand={onToggleExpand}
            />
          ))}
        </div>
      )}
    </section>
  )
}
