import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { formatWeekRange } from '@/lib/utils'
import { VALUE_LABEL_MAP } from '@/lib/constants'
import type { AchievementCategory } from '@/types'
import styles from './AchievementRow.module.scss'

type AchievementRowProps = {
  id: string
  weekId: string
  title: string
  detail: string | null
  category: string
  isHighlight: boolean
  companyValues: string[]
  weekStart: Date | string
  initiativeTitle?: string | null
}

export function AchievementRow({ id, weekId, title, detail, category, isHighlight, companyValues, weekStart, initiativeTitle }: AchievementRowProps) {
  const weekLabel = formatWeekRange(typeof weekStart === 'string' ? new Date(weekStart) : weekStart)

  return (
    <div className={styles.row}>
      <div className={styles.main}>
        <div className={styles.header}>
          {isHighlight && <span className={styles.star}>★</span>}
          <Badge type="category" value={category as AchievementCategory} />
          {/* The link's ::after covers the whole row, so the card stays clickable without nesting <a> tags. */}
          <Link href={`/weeks/${weekId}#achievement-${id}`} className={styles.titleLink}>
            <span className={styles.title}>{title}</span>
          </Link>
          {(companyValues ?? []).map((companyValue) => (
            <span key={companyValue} className={styles.valueTag}>{VALUE_LABEL_MAP[companyValue] ?? companyValue}</span>
          ))}
        </div>
        {detail && <MarkdownContent content={detail} className={styles.detail} />}
      </div>
      <div className={styles.meta}>
        {initiativeTitle && (
          <span className={styles.initiativeTag} title={initiativeTitle}>◎ {initiativeTitle}</span>
        )}
        <span className={styles.weekTag}>{weekLabel}</span>
      </div>
    </div>
  )
}
