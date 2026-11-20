'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { AchievementRow } from '@/components/ui/AchievementRow'
import { DateRangeFilter } from '@/components/ui/DateRangeFilter'
import { getAchievementsForReview } from '@/app/actions/achievements'
import { getLastCompletedCycle } from '@/lib/reviewCycles'
import { sortEvidence, toEvidenceText, toImpactText } from '@/lib/reviewEvidence'
import { monthRangeToDates } from '@/lib/utils'
import { RECOGNITION_CATEGORIES, REVIEW_IMPACT_PROMPTS, REVIEW_VALUES } from '@/lib/constants'
import type { AchievementCategory, AchievementWithWeek } from '@/types'
import styles from './page.module.scss'

const IMPACT_TAB = 'IMPACT'

// One tab per Leapsome field, in the same order.
const TABS = [
  ...REVIEW_VALUES.map(({ value, label, prompt }) => ({ key: value, label, prompt })),
  { key: IMPACT_TAB, label: 'Impact', prompt: 'Key contributions and their impact over the cycle' },
]

type SelectableListProps = {
  tabKey: string
  items: AchievementWithWeek[]
  showInitiative: boolean
  excluded: Set<string>
  onToggle: (key: string) => void
}

const SelectableList = ({ tabKey, items, showInitiative, excluded, onToggle }: SelectableListProps) => (
  <div className={styles.achievementList}>
    {items.map((achievement) => {
      const key = `${tabKey}:${achievement.id}`
      return (
        <div key={achievement.id} className={styles.selectableRow}>
          <input
            type="checkbox"
            className={styles.checkbox}
            checked={!excluded.has(key)}
            onChange={() => onToggle(key)}
            aria-label={`Include "${achievement.title}" when copying`}
          />
          <div className={styles.selectableRowBody}>
            <AchievementRow
              id={achievement.id}
              weekId={achievement.week.id}
              title={achievement.title}
              detail={achievement.detail}
              category={achievement.category}
              isHighlight={achievement.isHighlight}
              companyValues={achievement.companyValues}
              weekStart={achievement.week.weekStart}
              initiativeTitle={showInitiative ? achievement.initiative?.title : null}
            />
          </div>
        </div>
      )
    })}
  </div>
)

export default function ReviewPage() {
  // The cycle under review is the most recent one that has ended.
  const [dateRange, setDateRange] = useState(() => {
    const { from, to } = getLastCompletedCycle()
    return { from, to }
  })
  const [achievements, setAchievements] = useState<AchievementWithWeek[]>([])
  const [activeTab, setActiveTab] = useState(TABS[0]!.key)
  const [highlightsOnly, setHighlightsOnly] = useState(false)
  // Keys are `${tab}:${achievementId}`, so unticking in one tab leaves the others alone.
  const [excluded, setExcluded] = useState<Set<string>>(new Set())
  const [copiedKey, setCopiedKey] = useState('')
  const [isPending, startTransition] = useTransition()
  const latestRequest = useRef(0)

  useEffect(() => {
    const requestId = ++latestRequest.current
    const { start, end } = monthRangeToDates(dateRange.from, dateRange.to)
    startTransition(async () => {
      const data = await getAchievementsForReview(start, end)
      // Ignore a slower earlier response if the range changed again meanwhile.
      if (requestId === latestRequest.current) setAchievements(data)
    })
  }, [dateRange.from, dateRange.to])

  const toggleExcluded = (key: string) => {
    setExcluded((previous) => {
      const next = new Set(previous)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(activeTab)
      setTimeout(() => setCopiedKey(''), 2500)
    })
  }

  const filtered = achievements.filter((achievement) => !highlightsOnly || achievement.isHighlight)
  const isIncluded = (tabKey: string) => (achievement: AchievementWithWeek) => !excluded.has(`${tabKey}:${achievement.id}`)

  // Values tabs
  const valueItems = (value: string) =>
    sortEvidence(filtered.filter((achievement) => achievement.companyValues?.includes(value)))

  // Impact tab: recognition on its own, everything else grouped by initiative
  const isRecognition = (achievement: AchievementWithWeek) =>
    RECOGNITION_CATEGORIES.includes(achievement.category as AchievementCategory)
  const recognition = sortEvidence(filtered.filter(isRecognition))
  const projectItems = sortEvidence(filtered.filter((achievement) => !isRecognition(achievement)))
  const projectGroups: { id: string; title: string; items: AchievementWithWeek[] }[] = []
  for (const achievement of projectItems) {
    const id = achievement.initiative?.id ?? 'none'
    const title = achievement.initiative?.title ?? 'No initiative'
    let group = projectGroups.find((candidate) => candidate.id === id)
    if (!group) {
      group = { id, title, items: [] }
      projectGroups.push(group)
    }
    group.items.push(achievement)
  }
  // "No initiative" goes last
  projectGroups.sort((first, second) => Number(first.id === 'none') - Number(second.id === 'none'))

  const countFor = (tabKey: string) => (tabKey === IMPACT_TAB ? filtered.length : valueItems(tabKey).length)

  // Copy text for the active tab, only ticked items
  const impactText = () =>
    toImpactText(
      projectGroups
        .map((group) => ({ title: group.title, items: group.items.filter(isIncluded(IMPACT_TAB)) }))
        .filter((group) => group.items.length > 0),
      recognition.filter(isIncluded(IMPACT_TAB)),
    )
  const copyPayload =
    activeTab === IMPACT_TAB
      ? { text: impactText(), count: [...projectItems, ...recognition].filter(isIncluded(IMPACT_TAB)).length }
      : (() => {
          const selected = valueItems(activeTab).filter(isIncluded(activeTab))
          return { text: toEvidenceText(selected), count: selected.length }
        })()

  const activeTabInfo = TABS.find((tab) => tab.key === activeTab) ?? TABS[0]!

  // AI summaries (generated per week, shown as an optional starting point for Impact)
  const uniqueSummaries = [
    ...new Set(
      achievements
        .map((achievement) => achievement.week.aiReviewSummary)
        .filter((summary): summary is string => summary !== null && summary.trim().length > 0),
    ),
  ]
  const combinedReview = uniqueSummaries.join('\n\n')

  const handleTabKeyDown = (event: React.KeyboardEvent) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (step === 0) return
    event.preventDefault()
    const index = TABS.findIndex((tab) => tab.key === activeTab)
    const next = TABS[(index + step + TABS.length) % TABS.length]!
    setActiveTab(next.key)
    document.getElementById(`tab-${next.key}`)?.focus()
  }

  const renderValuePane = (value: string) => {
    const items = valueItems(value)
    if (items.length === 0) {
      return (
        <p className={styles.emptyHint}>
          No examples yet. Tag achievements with {activeTabInfo.label} to see them here.
        </p>
      )
    }
    return (
      <SelectableList tabKey={value} items={items} showInitiative excluded={excluded} onToggle={toggleExcluded} />
    )
  }

  const renderImpactPane = () => (
    <div className={styles.impactPane}>
      <div className={styles.promptCard}>
        <div className={styles.promptTitle}>The impact question asks you to reflect on</div>
        <ul className={styles.promptList}>
          {REVIEW_IMPACT_PROMPTS.map((prompt) => <li key={prompt}>{prompt}</li>)}
        </ul>
      </div>

      {combinedReview && (
        <details className={styles.aiDraft}>
          <summary className={styles.aiDraftSummary}>AI review summary (optional starting point)</summary>
          <div className={styles.aiDraftBody}>
            {uniqueSummaries.map((summary) => <p key={summary} className={styles.summaryParagraph}>{summary}</p>)}
            <Button variant="secondary" size="sm" onClick={() => navigator.clipboard.writeText(combinedReview)}>
              Copy summary
            </Button>
          </div>
        </details>
      )}

      {projectGroups.map((group) => (
        <section key={group.id} className={styles.impactGroup}>
          <h3 className={styles.groupTitle}>
            {group.title}
            <span className={styles.count}>{group.items.length}</span>
          </h3>
          <SelectableList tabKey={IMPACT_TAB} items={group.items} showInitiative={false} excluded={excluded} onToggle={toggleExcluded} />
        </section>
      ))}

      {recognition.length > 0 && (
        <section className={styles.impactGroup}>
          <h3 className={styles.groupTitle}>
            Recognition and feedback
            <span className={styles.count}>{recognition.length}</span>
          </h3>
          <SelectableList tabKey={IMPACT_TAB} items={recognition} showInitiative excluded={excluded} onToggle={toggleExcluded} />
        </section>
      )}

      {filtered.length === 0 && <p className={styles.emptyHint}>No achievements match these filters.</p>}
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Review Mode</h1>
        <p className={styles.pageSubtitle}>
          One tab per Leapsome field. Untick anything you don&apos;t want, then copy and paste.
        </p>
      </div>

      <div className={styles.filterBar}>
        <DateRangeFilter from={dateRange.from} to={dateRange.to} onChange={setDateRange} />
        <button
          type="button"
          className={`${styles.controlChip} ${highlightsOnly ? styles.controlChipActive : ''}`}
          onClick={() => setHighlightsOnly(!highlightsOnly)}
        >
          ★ Highlights only
        </button>
      </div>

      {isPending && <div className={styles.loading}>Loading…</div>}

      {!isPending && achievements.length === 0 && <EmptyState message="No achievements in this review cycle." />}

      {!isPending && achievements.length > 0 && (
        <div className={styles.review}>
          <div className={styles.tabs} role="tablist" aria-label="Leapsome fields" onKeyDown={handleTabKeyDown}>
            {TABS.map((tab) => (
              <button
                key={tab.key}
                id={`tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                aria-controls={`panel-${tab.key}`}
                tabIndex={activeTab === tab.key ? 0 : -1}
                className={`${styles.tab} ${activeTab === tab.key ? styles.tabActive : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                <span className={styles.count}>{countFor(tab.key)}</span>
              </button>
            ))}
          </div>

          <div
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            className={styles.panel}
          >
            <div className={styles.panelHeader}>
              <p className={styles.panelPrompt}>{activeTabInfo.prompt}</p>
              <Button onClick={() => copyText(copyPayload.text)} disabled={copyPayload.count === 0}>
                {copiedKey === activeTab ? '✓ Copied' : `Copy ${copyPayload.count} for Leapsome`}
              </Button>
            </div>

            {activeTab === IMPACT_TAB ? renderImpactPane() : renderValuePane(activeTab)}
          </div>
        </div>
      )}
    </div>
  )
}
