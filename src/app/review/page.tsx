'use client'

import { useEffect, useState, useTransition } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { getAchievementsForReview } from '@/app/actions/achievements'
import { getWeekStart, formatWeekRange } from '@/lib/utils'
import type { AchievementWithWeek, AchievementCategory } from '@/types'
import styles from './page.module.scss'

function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function groupByWeek(items: AchievementWithWeek[]): Map<string, AchievementWithWeek[]> {
  const groups = new Map<string, AchievementWithWeek[]>()
  for (const item of items) {
    const key = item.weekId
    const existing = groups.get(key) ?? []
    groups.set(key, [...existing, item])
  }
  return groups
}

export default function ReviewPage() {
  const defaultTo = new Date()
  const defaultFrom = getWeekStart(new Date(defaultTo.getTime() - 30 * 24 * 60 * 60 * 1000))

  const [fromValue, setFromValue] = useState(toDateInputValue(defaultFrom))
  const [toValue, setToValue] = useState(toDateInputValue(defaultTo))
  const [achievements, setAchievements] = useState<AchievementWithWeek[]>([])
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()

  function loadData(from: string, to: string) {
    startTransition(async () => {
      const data = await getAchievementsForReview(new Date(from), new Date(to))
      setAchievements(data)
    })
  }

  // Load on mount with defaults
  useEffect(() => {
    loadData(fromValue, toValue)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function handleApply() {
    loadData(fromValue, toValue)
  }

  const groups = groupByWeek(achievements)
  const groupEntries = [...groups.entries()]

  // Collect all AI review summaries from weeks in range
  const reviewSummaries = achievements
    .map((a) => a.week.aiReviewSummary)
    .filter((s): s is string => s !== null && s.trim().length > 0)
  const uniqueSummaries = [...new Set(reviewSummaries)]
  const combinedReview = uniqueSummaries.join('\n\n')

  function handleCopy() {
    if (!combinedReview) return
    navigator.clipboard.writeText(combinedReview).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Review Mode</h1>
        <p className={styles.pageSubtitle}>
          Filter achievements by date range and export summaries for your performance review.
        </p>
      </div>

      <div className={styles.filterBar}>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} htmlFor="from-date">From</label>
          <input
            id="from-date"
            type="date"
            className={styles.dateInput}
            value={fromValue}
            onChange={(e) => setFromValue(e.target.value)}
          />
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} htmlFor="to-date">To</label>
          <input
            id="to-date"
            type="date"
            className={styles.dateInput}
            value={toValue}
            onChange={(e) => setToValue(e.target.value)}
          />
        </div>
        <Button onClick={handleApply} disabled={isPending}>
          {isPending ? 'Loading…' : 'Apply'}
        </Button>
      </div>

      <div className={styles.columns}>
        {/* Left: Achievements grouped by week */}
        <div className={styles.achievementsColumn}>
          <h2 className={styles.columnTitle}>
            Achievements
            {achievements.length > 0 && (
              <span className={styles.columnCount}>{achievements.length}</span>
            )}
          </h2>

          {!isPending && achievements.length === 0 && (
            <EmptyState message="No achievements in this date range." />
          )}

          {isPending && (
            <div className={styles.loading}>Loading…</div>
          )}

          {!isPending && groupEntries.map(([weekId, items]) => {
            const weekStart = items[0]?.week.weekStart
            return (
              <div key={weekId} className={styles.weekGroup}>
                <h3 className={styles.weekGroupTitle}>
                  {weekStart ? formatWeekRange(weekStart) : 'Unknown week'}
                </h3>
                <div className={styles.achievementList}>
                  {items.map((achievement) => (
                    <div key={achievement.id} className={styles.achievementRow}>
                      <Badge type="category" value={achievement.category as AchievementCategory} />
                      <div className={styles.achievementContent}>
                        <span className={styles.achievementTitle}>{achievement.title}</span>
                        {achievement.detail && (
                          <span className={styles.achievementDetail}>{achievement.detail}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* Right: AI review summary */}
        <div className={styles.summaryColumn}>
          <div className={styles.summaryHeader}>
            <h2 className={styles.columnTitle}>AI Review Summary</h2>
            {combinedReview && (
              <Button variant="secondary" size="sm" onClick={handleCopy}>
                {copied ? '✓ Copied' : 'Copy to clipboard'}
              </Button>
            )}
          </div>

          {!combinedReview && (
            <div className={styles.summaryEmpty}>
              <p>No AI summaries generated yet.</p>
              <p>Open individual week pages and use the &ldquo;Generate&rdquo; button to create summaries, then return here.</p>
            </div>
          )}

          {combinedReview && (
            <div className={styles.summaryContent}>
              {uniqueSummaries.map((summary, i) => (
                <p key={i} className={styles.summaryParagraph}>{summary}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
