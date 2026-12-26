import { Status } from '../../../ui/Status/Status'
import type { PortfolioProfile } from '../portfolioTypes'
import styles from './ProfileHero.module.css'

type ProfileHeroProps = {
  profile: PortfolioProfile
  workCount: number
  onJumpToWorks: () => void
}

export function ProfileHero({ profile, workCount, onJumpToWorks }: ProfileHeroProps) {
  return (
    <section className={styles.hero} aria-labelledby="portfolio-profile-title">
      <div className={styles.topRow}>
        <p className={styles.eyebrow}>PROFILE / PORTFOLIO SAMPLE</p>
        <Status tone="info">サンプルデータ</Status>
      </div>

      <div className={styles.headingBlock}>
        <h1 id="portfolio-profile-title" className={styles.title}>{profile.name}</h1>
        <p className={styles.role}>{profile.role}</p>
      </div>

      <p className={styles.bio}>{profile.bio}</p>

      <div className={styles.metaRow}>
        <span>{profile.location}</span>
        <span>{profile.availability}</span>
      </div>

      <p className={styles.sampleNotice}>{profile.sampleNotice}</p>

      <div className={styles.actions}>
        <a
          href="#portfolio-works"
          className={styles.primaryLink}
          onClick={event => {
            event.preventDefault()
            onJumpToWorks()
          }}
        >
          <span className={styles.linkContent}>
            作品一覧を見る（{String(workCount)}件） <span aria-hidden="true">↓</span>
          </span>
        </a>
      </div>

      <dl className={styles.activities}>
        {profile.activities.map(activity => (
          <div key={activity.id} className={styles.activityItem}>
            <dt className={styles.activityLabel}>{activity.label}</dt>
            <dd className={styles.activityDetail}>{activity.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
