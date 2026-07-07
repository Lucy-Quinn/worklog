'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { InitiativeForm } from '@/components/forms/InitiativeForm'
import { formatDate } from '@/lib/utils'
import styles from './page.module.scss'

type InitiativeRow = {
  id: string
  title: string
  description: string | null
  status: string
  startedAt: string
  completedAt: string | null
  achievementCount: number
}

type InitiativesListProps = { initiatives: InitiativeRow[] }

export function InitiativesList({ initiatives }: InitiativesListProps) {
  const [isAdding, setIsAdding] = useState(false)

  const active = initiatives.filter((initiative) => initiative.status === 'ACTIVE')
  const completed = initiatives.filter((initiative) => initiative.status === 'COMPLETED')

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

      {active.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionLabel}>Active</h2>
          <div className={styles.list}>
            {active.map((initiative) => <InitiativeRowCard key={initiative.id} initiative={initiative} />)}
          </div>
        </section>
      )}

      {completed.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionLabel}>Completed</h2>
          <div className={styles.list}>
            {completed.map((initiative) => <InitiativeRowCard key={initiative.id} initiative={initiative} />)}
          </div>
        </section>
      )}
    </div>
  )
}

const InitiativeRowCard = ({ initiative }: { initiative: InitiativeRow }) => {
  return (
    <Link href={`/initiatives/${initiative.id}`} className={styles.card}>
      <div className={styles.cardMain}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>{initiative.title}</h3>
        </div>
        {initiative.description && (
          <p className={styles.cardDescription}>{initiative.description}</p>
        )}
        <div className={styles.cardMeta}>
          <span>Started {formatDate(new Date(initiative.startedAt))}</span>
          {initiative.completedAt && (
            <span> · Completed {formatDate(new Date(initiative.completedAt))}</span>
          )}
          <span> · {initiative.achievementCount} achievement{initiative.achievementCount !== 1 ? 's' : ''}</span>
        </div>
      </div>
    </Link>
  )
}
