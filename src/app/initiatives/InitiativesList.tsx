'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DateRangeFilter } from '@/components/ui/DateRangeFilter'
import { EmptyState } from '@/components/ui/EmptyState'
import { InitiativeForm } from '@/components/forms/InitiativeForm'
import { getCurrentCycle } from '@/lib/reviewCycles'
import { formatDate, isInMonthRange, overlapsMonthRange } from '@/lib/utils'
import type { AchievementCategory } from '@/types'
import styles from './page.module.scss'

type InitiativeRow = {
  id: string
  title: string
  description: string | null
  status: string
  category: string | null
  startedAt: string
  completedAt: string | null
  achievementWeeks: string[]
}

type InitiativesListProps = { initiatives: InitiativeRow[] }

type StatusFilter = 'ALL' | 'ACTIVE' | 'COMPLETED'

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'COMPLETED', label: 'Completed' },
]

export function InitiativesList({ initiatives }: InitiativesListProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [dateRange, setDateRange] = useState(() => {
    const { from, to } = getCurrentCycle()
    return { from, to }
  })

  const isDateFiltered = dateRange.from !== '' || dateRange.to !== ''

  // Shown if it ran during the period or has achievements logged in it.
  const filtered = initiatives
    .filter((initiative) => status === 'ALL' || initiative.status === status)
    .filter((initiative) =>
      !isDateFiltered
      || overlapsMonthRange(initiative.startedAt, initiative.completedAt, dateRange.from, dateRange.to)
      || initiative.achievementWeeks.some((week) => isInMonthRange(week, dateRange.from, dateRange.to)),
    )

  const active = filtered.filter((initiative) => initiative.status === 'ACTIVE')
  const completed = filtered.filter((initiative) => initiative.status === 'COMPLETED')

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Initiatives</h1>
        {!isAdding && (
          <Button size="sm" onClick={() => setIsAdding(true)}>+ Add initiative</Button>
        )}
      </div>

      {isAdding && (
        <InitiativeForm
          onSuccess={() => setIsAdding(false)}
          onCancel={() => setIsAdding(false)}
        />
      )}

      {initiatives.length === 0 && !isAdding && (
        <EmptyState message="No initiatives yet. Use these to track larger multi-week efforts you can reference at review time." />
      )}

      {initiatives.length > 0 && (
        <div className={styles.filters}>
          <div className={styles.chips}>
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`${styles.chip} ${status === option.value ? styles.chipActive : ''}`}
                onClick={() => setStatus(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <DateRangeFilter from={dateRange.from} to={dateRange.to} onChange={setDateRange} />
        </div>
      )}

      {initiatives.length > 0 && filtered.length === 0 && (
        <EmptyState message="No initiatives match these filters." />
      )}

      {active.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionLabel}>Active · {active.length}</h2>
          <div className={styles.grid}>
            {active.map((initiative) => (
              <InitiativeRowCard key={initiative.id} initiative={initiative} dateRange={dateRange} />
            ))}
          </div>
        </section>
      )}

      {completed.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionLabel}>Completed · {completed.length}</h2>
          <div className={styles.grid}>
            {completed.map((initiative) => (
              <InitiativeRowCard key={initiative.id} initiative={initiative} dateRange={dateRange} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

type InitiativeRowCardProps = {
  initiative: InitiativeRow
  dateRange: { from: string; to: string }
}

const InitiativeRowCard = ({ initiative, dateRange }: InitiativeRowCardProps) => {
  const total = initiative.achievementWeeks.length
  const inPeriod = initiative.achievementWeeks
    .filter((week) => isInMonthRange(week, dateRange.from, dateRange.to)).length
  const isDateFiltered = dateRange.from !== '' || dateRange.to !== ''
  const noun = `achievement${total !== 1 ? 's' : ''}`
  // "2 of 5 achievements in this period" only when some fall outside the selected range.
  const countLabel = isDateFiltered && inPeriod !== total
    ? `${inPeriod} of ${total} ${noun} in this period`
    : `${total} ${noun}`

  return (
    <Link href={`/initiatives/${initiative.id}`} className={styles.card}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{initiative.title}</h3>
        <div className={styles.cardBadges}>
          {initiative.category && <Badge type="category" value={initiative.category as AchievementCategory} />}
          <Badge
            type="generic"
            value={initiative.status === 'COMPLETED' ? 'Completed' : 'Active'}
            color={initiative.status === 'COMPLETED' ? 'green' : 'blue'}
          />
        </div>
      </div>
      {initiative.description && (
        <p className={styles.cardDescription}>{initiative.description}</p>
      )}
      <div className={styles.cardFooter}>
        <span>
          {formatDate(new Date(initiative.startedAt))}
          {' → '}
          {initiative.completedAt ? formatDate(new Date(initiative.completedAt)) : 'ongoing'}
        </span>
        <span className={styles.cardCount}>
          {countLabel}
        </span>
      </div>
    </Link>
  )
}
