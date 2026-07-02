'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { InitiativeForm } from '@/components/forms/InitiativeForm'
import { deleteInitiative } from '@/app/actions/initiatives'
import { formatWeekRange } from '@/lib/utils'
import type { Initiative, AchievementCategory } from '@/types'
import styles from '../page.module.scss'

type InitiativeDTO = {
  id: string
  title: string
  description: string | null
  status: string
  category: string | null
  startedAt: string
  completedAt: string | null
}

type Props = {
  initiative: InitiativeDTO
  weekGroups: {
    weekId: string
    weekStart: string
    achievements: { id: string; title: string; detail: string | null; category: string }[]
  }[]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

export function InitiativeDetail({ initiative, weekGroups }: Props) {
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [, startDelete] = useTransition()

  function handleDelete() {
    if (!confirm(`Delete initiative "${initiative.title}"? Linked achievements will be kept (just unlinked).`)) return
    startDelete(async () => {
      const result = await deleteInitiative(initiative.id)
      if (result.success) router.push('/initiatives')
    })
  }

  const formInitial: Initiative = {
    id: initiative.id,
    title: initiative.title,
    description: initiative.description,
    status: initiative.status,
    category: initiative.category,
    startedAt: new Date(initiative.startedAt),
    completedAt: initiative.completedAt ? new Date(initiative.completedAt) : null,
    createdAt: new Date(initiative.startedAt),
    updatedAt: new Date(initiative.startedAt),
  }

  return (
    <div className={styles.page}>
      <div className={styles.detailTitleBlock}>
        <Link href="/initiatives" className={styles.backLink}>← All initiatives</Link>
        <div className={styles.detailHeader}>
          <div className={styles.detailTitleBlock}>
            <div className={styles.cardHeader}>
              <h1 className={styles.pageTitle}>{initiative.title}</h1>
              <span className={styles.detailMeta}>
                {initiative.status === 'ACTIVE' ? 'Active' : 'Completed'}
              </span>
            </div>
            <div className={styles.detailMeta}>
              <span>Started {formatDate(initiative.startedAt)}</span>
              {initiative.completedAt && (
                <span> · Completed {formatDate(initiative.completedAt)}</span>
              )}
            </div>
          </div>
          {!isEditing && (
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>Edit</Button>
          )}
        </div>
        {initiative.description && !isEditing && (
          <MarkdownContent content={initiative.description ?? ''} className={styles.detailDescription} />
        )}
      </div>

      {isEditing && (
        <InitiativeForm
          initial={formInitial}
          onSuccess={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
          onDelete={handleDelete}
        />
      )}

      {weekGroups.length === 0 && (
        <EmptyState message="No achievements linked to this initiative yet. Link achievements to this initiative when adding them to a week." />
      )}

      {weekGroups.map((group) => (
        <div key={group.weekId} className={styles.weekGroup}>
          <Link href={`/weeks/${group.weekId}`} className={styles.weekLink}>
            <span className={styles.weekLabel}>
              Week of {formatWeekRange(new Date(group.weekStart))} →
            </span>
          </Link>
          {group.achievements.map((a) => (
            <div key={a.id} className={styles.achievementCard}>
              <div className={styles.achievementHeader}>
                <h3 className={styles.achievementTitle}>{a.title}</h3>
                <Badge type="category" value={a.category as AchievementCategory} />
              </div>
              {a.detail && <MarkdownContent content={a.detail} className={styles.achievementDetail} />}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
