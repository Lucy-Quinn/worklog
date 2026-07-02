'use client'

import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { getAchievementsForReview } from '@/app/actions/achievements'
import { getWeekStart, formatWeekRange } from '@/lib/utils'
import type { AchievementWithWeek, AchievementCategory } from '@/types'
import styles from './page.module.scss'

const CATEGORY_ORDER: AchievementCategory[] = ['IMPACT', 'DELIVERY', 'QUALITY', 'COLLABORATION', 'INITIATIVE', 'LEADERSHIP', 'RECOGNITION']
const CATEGORY_LABELS: Record<AchievementCategory, string> = {
  IMPACT: 'Impact',
  DELIVERY: 'Delivery',
  QUALITY: 'Quality',
  COLLABORATION: 'Collaboration',
  INITIATIVE: 'Growth',
  LEADERSHIP: 'Leadership',
  RECOGNITION: 'Recognition',
}

const COMPANY_VALUES = [
  { value: '', label: 'All values' },
  { value: 'CARE', label: 'Care' },
  { value: 'DRIVE', label: 'Drive' },
  { value: 'EXCELLENCE', label: 'Excellence' },
]

const VALUE_LABELS: Record<string, string> = { CARE: 'Care', DRIVE: 'Drive', EXCELLENCE: 'Excellence' }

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

  function toggleCollapse(key: string) {
    setCollapsed(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function loadData(from: string, to: string) {
    startTransition(async () => {
      const data = await getAchievementsForReview(new Date(from), new Date(to))
      setAchievements(data)
    })
  }

  useEffect(() => {
    loadData(fromValue, toValue)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function handleApply() {
    loadData(fromValue, toValue)
  }

  // Apply filters
  function matchesFilters(a: AchievementWithWeek) {
    if (highlightsOnly && !a.isHighlight) return false
    if (companyValue && !a.companyValues?.includes(companyValue)) return false
    return true
  }

  const filtered = achievements.filter(matchesFilters)
  const withInitiative = filtered.filter((a) => a.initiative !== null)
  const standalone = filtered.filter((a) => a.initiative === null)

  // Group by initiative
  const initiativeMap = new Map<string, { id: string; title: string; items: AchievementWithWeek[] }>()
  for (const a of withInitiative) {
    const key = a.initiative!.id
    if (!initiativeMap.has(key)) initiativeMap.set(key, { id: key, title: a.initiative!.title, items: [] })
    initiativeMap.get(key)!.items.push(a)
  }
  const initiativeGroups = [...initiativeMap.values()]

  // Group standalone by category
  const categoryMap = new Map<string, AchievementWithWeek[]>()
  for (const a of standalone) {
    categoryMap.set(a.category, [...(categoryMap.get(a.category) ?? []), a])
  }
  const categoryGroups = CATEGORY_ORDER
    .filter((cat) => categoryMap.has(cat))
    .map((cat) => ({ category: cat, items: categoryMap.get(cat)! }))

  // AI summaries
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
                {COMPANY_VALUES.map((v) => (
                  <button
                    key={v.value}
                    type="button"
                    className={`${styles.controlChip} ${companyValue === v.value ? styles.controlChipActive : ''}`}
                    onClick={() => setCompanyValue(v.value)}
                  >
                    {v.label}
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
                    onKeyDown={(e) => { if (e.key === 'Enter') toggleCollapse(`initiative-${id}`) }}
                  >
                    <div className={styles.groupTitle}>{title}</div>
                    <span className={`${styles.chevron} ${collapsed.has(`initiative-${id}`) ? styles.chevronCollapsed : ''}`}>▾</span>
                  </div>
                  {!collapsed.has(`initiative-${id}`) && (
                    <div className={styles.achievementList}>
                      {items.map((a) => <AchievementRow key={a.id} achievement={a} />)}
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
                    onKeyDown={(e) => { if (e.key === 'Enter') toggleCollapse(`cat-${category}`) }}
                  >
                    <div className={styles.groupTitle}>{CATEGORY_LABELS[category]}</div>
                    <span className={`${styles.chevron} ${collapsed.has(`cat-${category}`) ? styles.chevronCollapsed : ''}`}>▾</span>
                  </div>
                  {!collapsed.has(`cat-${category}`) && (
                    <div className={styles.achievementList}>
                      {items.map((a) => <AchievementRow key={a.id} achievement={a} />)}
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

type AchievementRowProps = { achievement: AchievementWithWeek }

const VALUE_LABEL_MAP: Record<string, string> = { CARE: 'Care', DRIVE: 'Drive', EXCELLENCE: 'Excellence' }

function AchievementRow({ achievement }: AchievementRowProps) {
  return (
    <Link href={`/weeks/${achievement.week.id}#achievement-${achievement.id}`} className={styles.achievementRow}>
      {achievement.isHighlight && <span className={styles.rowStar}>★</span>}
      <Badge type="category" value={achievement.category as AchievementCategory} />
      <div className={styles.achievementContent}>
        <div className={styles.achievementMeta}>
          <span className={styles.achievementTitle}>{achievement.title}</span>
          {(achievement.companyValues ?? []).map((v) => (
            <span key={v} className={styles.valueTag}>{VALUE_LABEL_MAP[v] ?? v}</span>
          ))}
          <span className={styles.weekTag}>{formatWeekRange(achievement.week.weekStart)}</span>
        </div>
        {achievement.detail && (
          <MarkdownContent content={achievement.detail} className={styles.achievementDetail} />
        )}
      </div>
    </Link>
  )
}
