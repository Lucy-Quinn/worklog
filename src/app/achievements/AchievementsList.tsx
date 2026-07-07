'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { AchievementRow } from '@/components/ui/AchievementRow'
import { COMPANY_VALUES } from '@/lib/constants'
import type { AchievementCategory } from '@/types'
import styles from './page.module.scss'

type AchievementItem = {
  id: string
  title: string
  detail: string | null
  category: string
  weekId: string
  weekStart: string
  initiativeId: string | null
  initiativeTitle: string | null
  isHighlight: boolean
  companyValues: string[]
}

type AchievementsListProps = { achievements: AchievementItem[] }

const LEGEND: { value: AchievementCategory; description: string }[] = [
  { value: 'IMPACT',        description: 'Outcomes that moved the needle — features shipped, metrics improved, decisions made.' },
  { value: 'DELIVERY',      description: 'Solid execution. PRs merged, projects completed, tasks shipped reliably.' },
  { value: 'QUALITY',       description: 'Raising the bar on code, testing, performance, or standards.' },
  { value: 'COLLABORATION', description: 'Working across teams, unblocking others, communication, feedback.' },
  { value: 'INITIATIVE',    description: 'Acting beyond your scope. Self-directed work, proactiveness, learning.' },
  { value: 'RECOGNITION',   description: 'Formal acknowledgement — promotions, awards, positive performance feedback.' },
  { value: 'LEADERSHIP',    description: 'Operating above your level — driving decisions, mentoring, owning outcomes end-to-end.' },
]

const CATEGORIES: { value: AchievementCategory | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'IMPACT', label: 'Impact' },
  { value: 'DELIVERY', label: 'Delivery' },
  { value: 'QUALITY', label: 'Quality' },
  { value: 'COLLABORATION', label: 'Collaboration' },
  { value: 'INITIATIVE', label: 'Growth' },
  { value: 'RECOGNITION', label: 'Recognition' },
  { value: 'LEADERSHIP', label: 'Leadership' },
]

export function AchievementsList({ achievements }: AchievementsListProps) {
  const [category, setCategory] = useState<AchievementCategory | 'ALL'>('ALL')
  const [initiativeId, setInitiativeId] = useState('')
  const [companyValue, setCompanyValue] = useState('')
  const [highlightsOnly, setHighlightsOnly] = useState(false)

  const initiatives = Array.from(
    new Map(
      achievements
        .filter((achievement) => achievement.initiativeId && achievement.initiativeTitle)
        .map((achievement) => [achievement.initiativeId!, { id: achievement.initiativeId!, title: achievement.initiativeTitle! }])
    ).values()
  )

  const filtered = achievements
    .filter((achievement) => category === 'ALL' || achievement.category === category)
    .filter((achievement) => !initiativeId || achievement.initiativeId === initiativeId)
    .filter((achievement) => !companyValue || (achievement.companyValues ?? []).includes(companyValue))
    .filter((achievement) => !highlightsOnly || achievement.isHighlight)

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>
          Achievements
          {filtered.length > 0 && (
            <span className={styles.count}>{filtered.length}</span>
          )}
        </h1>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.filters}>
            <div className={styles.chips}>
              {CATEGORIES.map((categoryOption) => (
                <button
                  key={categoryOption.value}
                  type="button"
                  className={`${styles.chip} ${category === categoryOption.value ? styles.chipActive : ''}`}
                  onClick={() => setCategory(categoryOption.value)}
                >
                  {categoryOption.label}
                </button>
              ))}
            </div>
            {initiatives.length > 0 && (
              <select
                className={styles.initiativeSelect}
                value={initiativeId}
                onChange={(event) => setInitiativeId(event.target.value)}
              >
                <option value="">All initiatives</option>
                {initiatives.map((initiative) => (
                  <option key={initiative.id} value={initiative.id}>{initiative.title}</option>
                ))}
              </select>
            )}
          </div>

          <div className={styles.subFilters}>
            {COMPANY_VALUES.map((companyValueOption) => (
              <button
                key={companyValueOption.value}
                type="button"
                className={`${styles.chip} ${companyValue === companyValueOption.value ? styles.chipActive : ''}`}
                onClick={() => setCompanyValue(companyValueOption.value)}
              >
                {companyValueOption.label}
              </button>
            ))}
            <button
              type="button"
              className={`${styles.highlightChip} ${highlightsOnly ? styles.highlightChipActive : ''}`}
              onClick={() => setHighlightsOnly(!highlightsOnly)}
            >
              ★ Highlights
            </button>
          </div>

          {filtered.length === 0 && (
            <EmptyState message="No achievements match these filters." />
          )}

          <div className={styles.list}>
            {filtered.map((achievement) => (
              <AchievementRow
                key={achievement.id}
                id={achievement.id}
                weekId={achievement.weekId}
                title={achievement.title}
                detail={achievement.detail}
                category={achievement.category}
                isHighlight={achievement.isHighlight}
                companyValues={achievement.companyValues}
                weekStart={achievement.weekStart}
                initiativeTitle={achievement.initiativeTitle}
              />
            ))}
          </div>
        </div>

        <aside className={styles.legend}>
          <h3 className={styles.legendTitle}>Category guide</h3>
          <div className={styles.legendList}>
            {LEGEND.map((item) => (
              <div key={item.value} className={styles.legendItem}>
                <Badge type="category" value={item.value} />
                <p className={styles.legendDescription}>{item.description}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}
