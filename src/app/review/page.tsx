'use client'

import { useEffect, useState, useTransition } from 'react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { AchievementRow } from '@/components/ui/AchievementRow'
import { getAchievementsForReview } from '@/app/actions/achievements'
import { getWeekStart } from '@/lib/utils'
import { CATEGORY_LABELS, COMPANY_VALUES } from '@/lib/constants'
import type { AchievementWithWeek, AchievementCategory } from '@/types'
import styles from './page.module.scss'

const CATEGORY_ORDER: AchievementCategory[] = ['IMPACT', 'DELIVERY', 'QUALITY', 'COLLABORATION', 'INITIATIVE', 'LEADERSHIP', 'RECOGNITION']

function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export default function ReviewPage() {
  const defaultTo = new Date()
  const defaultFrom = getWeekStart(new Date(defaultTo.getTime() - 30 * 24 * 60 * 60 * 1000))

  const [fromValue, setFromValue] = useState(toDateInputValue(defaultFrom))
  const [toValue, setToValue] = useState(toDateInputValue(defaultTo))
  const [achievements, setAchievements] = useState<AchievementWithWeek[]>([])
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()

  // Filters
  const [highlightsOnly, setHighlightsOnly] = useState(false)
  const [companyValue, setCompanyValue] = useState('')

  // Collapsible group state — set of collapsed group keys
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  const toggleCollapse = (key: string) => {
    setCollapsed(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const loadData = (from: string, to: string) => {
    startTransition(async () => {
      const data = await getAchievementsForReview(new Date(from), new Date(to))
      setAchievements(data)
    })
  }

  useEffect(() => {
    loadData(fromValue, toValue)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleApply = () => {
    loadData(fromValue, toValue)
  }

  const matchesFilters = (achievement: AchievementWithWeek) => {
    if (highlightsOnly && !achievement.isHighlight) return false
    if (companyValue && !achievement.companyValues?.includes(companyValue)) return false
    return true
  }

  const filtered = achievements.filter(matchesFilters)
  const withInitiative = filtered.filter((achievement) => achievement.initiative !== null)
  const standalone = filtered.filter((achievement) => achievement.initiative === null)

  // Group by initiative
  const initiativeMap = new Map<string, { id: string; title: string; items: AchievementWithWeek[] }>()
  for (const achievement of withInitiative) {
    const key = achievement.initiative!.id
    if (!initiativeMap.has(key)) initiativeMap.set(key, { id: key, title: achievement.initiative!.title, items: [] })
    initiativeMap.get(key)!.items.push(achievement)
  }
  const initiativeGroups = [...initiativeMap.values()]

  // Group standalone by category
  const categoryMap = new Map<string, AchievementWithWeek[]>()
  for (const achievement of standalone) {
    categoryMap.set(achievement.category, [...(categoryMap.get(achievement.category) ?? []), achievement])
  }
  const categoryGroups = CATEGORY_ORDER
    .filter((cat) => categoryMap.has(cat))
    .map((cat) => ({ category: cat, items: categoryMap.get(cat)! }))

  // AI summaries
  const reviewSummaries = achievements
    .map((achievement) => achievement.week.aiReviewSummary)
    .filter((summary): summary is string => summary !== null && summary.trim().length > 0)
  const uniqueSummaries = [...new Set(reviewSummaries)]
  const combinedReview = uniqueSummaries.join('\n\n')

  const handleCopy = () => {
    if (!combinedReview) return
    navigator.clipboard.writeText(combinedReview).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  const hasResults = initiativeGroups.length > 0 || categoryGroups.length > 0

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
            onChange={(event) => setFromValue(event.target.value)}
          />
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} htmlFor="to-date">To</label>
          <input
            id="to-date"
            type="date"
            className={styles.dateInput}
            value={toValue}
            onChange={(event) => setToValue(event.target.value)}
          />
        </div>
        <Button onClick={handleApply} disabled={isPending}>
          {isPending ? 'Loading…' : 'Apply'}
        </Button>
      </div>

      <div className={styles.columns}>
        <div className={styles.achievementsColumn}>
          <div className={styles.columnHeader}>
            <h2 className={styles.columnTitle}>
              Achievements
              {achievements.length > 0 && (
                <span className={styles.columnCount}>{filtered.length}/{achievements.length}</span>
              )}
            </h2>

            <div className={styles.reviewControls}>
              <button
                type="button"
                className={`${styles.controlChip} ${highlightsOnly ? styles.controlChipActive : ''}`}
                onClick={() => setHighlightsOnly(!highlightsOnly)}
              >
                ★ Highlights only
              </button>
              <div className={styles.valueChips}>
                {COMPANY_VALUES.map((companyValueOption) => (
                  <button
                    key={companyValueOption.value}
                    type="button"
                    className={`${styles.controlChip} ${companyValue === companyValueOption.value ? styles.controlChipActive : ''}`}
                    onClick={() => setCompanyValue(companyValueOption.value)}
                  >
                    {companyValueOption.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isPending && <div className={styles.loading}>Loading…</div>}

          {!isPending && achievements.length === 0 && (
            <EmptyState message="No achievements in this date range." />
          )}

          {!isPending && achievements.length > 0 && !hasResults && (
            <EmptyState message="No achievements match these filters." />
          )}

          {!isPending && initiativeGroups.length > 0 && (
            <div className={styles.section}>
              <h3 className={styles.sectionLabel}>Initiatives</h3>
              {initiativeGroups.map(({ id, title, items }) => (
                <div key={id} className={styles.groupCard}>
                  <div
                    className={styles.groupHeader}
                    onClick={() => toggleCollapse(`initiative-${id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => { if (event.key === 'Enter') toggleCollapse(`initiative-${id}`) }}
                  >
                    <div className={styles.groupTitle}>{title}</div>
                    <span className={`${styles.chevron} ${collapsed.has(`initiative-${id}`) ? styles.chevronCollapsed : ''}`}>▾</span>
                  </div>
                  {!collapsed.has(`initiative-${id}`) && (
                    <div className={styles.achievementList}>
                      {items.map((achievement) => (
                      <AchievementRow
                        key={achievement.id}
                        id={achievement.id}
                        weekId={achievement.week.id}
                        title={achievement.title}
                        detail={achievement.detail}
                        category={achievement.category}
                        isHighlight={achievement.isHighlight}
                        companyValues={achievement.companyValues}
                        weekStart={achievement.week.weekStart}
                        initiativeTitle={achievement.initiative?.title}
                      />
                    ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!isPending && categoryGroups.length > 0 && (
            <div className={styles.section}>
              <h3 className={styles.sectionLabel}>Other achievements</h3>
              {categoryGroups.map(({ category, items }) => (
                <div key={category} className={styles.groupCard}>
                  <div
                    className={styles.groupHeader}
                    onClick={() => toggleCollapse(`cat-${category}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => { if (event.key === 'Enter') toggleCollapse(`cat-${category}`) }}
                  >
                    <div className={styles.groupTitle}>{CATEGORY_LABELS[category]}</div>
                    <span className={`${styles.chevron} ${collapsed.has(`cat-${category}`) ? styles.chevronCollapsed : ''}`}>▾</span>
                  </div>
                  {!collapsed.has(`cat-${category}`) && (
                    <div className={styles.achievementList}>
                      {items.map((achievement) => (
                      <AchievementRow
                        key={achievement.id}
                        id={achievement.id}
                        weekId={achievement.week.id}
                        title={achievement.title}
                        detail={achievement.detail}
                        category={achievement.category}
                        isHighlight={achievement.isHighlight}
                        companyValues={achievement.companyValues}
                        weekStart={achievement.week.weekStart}
                        initiativeTitle={achievement.initiative?.title}
                      />
                    ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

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
              {uniqueSummaries.map((summary) => (
                <p key={summary} className={styles.summaryParagraph}>{summary}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

