import Link from 'next/link'
import { formatWeekRange, formatDate, isCurrentWeek, truncate, stripMarkdown } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import type { WeekWithCounts, AchievementCategory } from '@/types'
import styles from './WeekCard.module.scss'

type WeekCardProps = {
  week: WeekWithCounts
}

export function WeekCard({ week }: WeekCardProps) {
  const isCurrent = isCurrentWeek(week.weekStart)
  const topAchievement = week.achievements[0]

  return (
    <Link
      href={`/weeks/${week.id}`}
      className={`${styles.card} ${isCurrent ? styles.cardCurrent : ''}`}
    >
      <div className={styles.header}>
        <div className={styles.dateRange}>
          {isCurrent && <span className={styles.currentBadge}>Current week</span>}
          <h2 className={`${styles.title} ${isCurrent ? styles.titleCurrent : ''}`}>
            {formatWeekRange(week.weekStart)}
          </h2>
        </div>
        <span className={styles.updated}>Updated {formatDate(week.updatedAt)}</span>
      </div>

      {week.summary && (
        <p className={styles.summary}>{truncate(stripMarkdown(week.summary), 120)}</p>
      )}

      {topAchievement && (
        <div className={styles.topAchievement}>
          <span className={styles.achievementLabel}>↑</span>
          <span className={styles.achievementTitle}>{topAchievement.title}</span>
          <Badge type="category" value={topAchievement.category as AchievementCategory} />
        </div>
      )}

      <div className={styles.counts}>
        <CountPill count={week._count.pullRequests} label="PR" plural="PRs" />
        <CountPill count={week._count.tickets} label="ticket" />
        <CountPill count={week._count.achievements} label="achievement" />
      </div>
    </Link>
  )
}

const CountPill = ({ count, label, plural }: { count: number; label: string; plural?: string }) => {
  if (count === 0) return null
  const text = `${count} ${count !== 1 ? (plural ?? `${label}s`) : label}`
  return <span className={styles.countPill}>{text}</span>
}
