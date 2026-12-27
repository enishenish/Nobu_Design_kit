import { useMemo, useRef, useState } from 'react'
import { ProfileHero } from '../ProfileHero/ProfileHero'
import { WorksSection } from '../WorksSection/WorksSection'
import { allTagFilter } from '../portfolioContent'
import { createPortfolioDataset } from '../portfolioFixtures'
import {
  collectWorkTags,
  filterWorksByTag,
  toggleExpandedWork,
} from '../portfolioState'
import type { PortfolioScenario } from '../portfolioTypes'
import styles from './PortfolioScreen.module.css'

type PortfolioScreenProps = {
  scenario: PortfolioScenario
}

export function PortfolioScreen({ scenario }: PortfolioScreenProps) {
  const dataset = useMemo(() => createPortfolioDataset(scenario), [scenario])
  const [selectedTag, setSelectedTag] = useState(allTagFilter)
  const [expandedIds, setExpandedIds] = useState<string[]>([])
  const worksSectionRef = useRef<HTMLElement>(null)

  const tags = useMemo(() => collectWorkTags(dataset.works), [dataset.works])
  const visibleWorks = useMemo(
    () => filterWorksByTag(dataset.works, selectedTag),
    [dataset.works, selectedTag],
  )

  function jumpToWorks() {
    const section = worksSectionRef.current
    if (!section) return
    section.focus({ preventScroll: true })
    section.scrollIntoView({ behavior: 'instant', block: 'start' })
  }

  return (
    <div className={styles.layout}>
      <ProfileHero
        profile={dataset.profile}
        workCount={dataset.works.length}
        onJumpToWorks={jumpToWorks}
      />

      <WorksSection
        sectionRef={worksSectionRef}
        works={visibleWorks}
        totalCount={dataset.works.length}
        tags={tags}
        selectedTag={selectedTag}
        expandedIds={expandedIds}
        onSelectTag={setSelectedTag}
        onToggleExpand={workId => setExpandedIds(current => toggleExpandedWork(current, workId))}
      />

      <p className={styles.srStatus} role="status" aria-atomic="true">
        {`作品表示件数: ${String(visibleWorks.length)} / ${String(dataset.works.length)} 件`}
      </p>
    </div>
  )
}
