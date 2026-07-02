'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { SectionShell } from '@/components/ui/SectionShell'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { AchievementForm } from '@/components/forms/AchievementForm'
import { useSectionState } from '@/hooks/useSectionState'
import { deleteAchievement } from '@/app/actions/achievements'
import type { Achievement, AchievementCategory, Initiative } from '@/types'
import styles from '../sections.module.scss'

type AchievementSectionProps = {
  weekId: string
  items: Achievement[]
  initiatives: Initiative[]
}

export function AchievementSection({ weekId, items, initiatives }: AchievementSectionProps) {
  const { editing, openAdd, openEdit, close } = useSectionState()
  const [isDeleting, startDelete] = useTransition()

  function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"?`)) return
    startDelete(async () => {
      await deleteAchievement(id, weekId)
      close()
    })
  }

  return (
    <SectionShell
      title="Achievements"
      count={items.length}
      onAdd={openAdd}
      addLabel="Add achievement"
      isAdding={editing.type === 'add'}
    >
      {items.length === 0 && editing.type === 'none' && (
        <EmptyState message="No achievements logged yet. What went well this week?" />
      )}

      {items.map((achievement) =>
        editing.type === 'edit' && editing.id === achievement.id ? (
          <AchievementForm
            key={achievement.id}
            weekId={weekId}
            initiatives={initiatives}
            initial={achievement}
            onSuccess={close}
            onCancel={close}
            onDelete={() => handleDelete(achievement.id, achievement.title)}
          />
        ) : (
          <AchievementItem
            key={achievement.id}
            achievement={achievement}
            initiative={initiatives.find((i) => i.id === achievement.initiativeId)}
            onEdit={() => openEdit(achievement.id)}
            isPending={isDeleting}
          />
        ),
      )}

      {editing.type === 'add' && (
        <AchievementForm weekId={weekId} initiatives={initiatives} onSuccess={close} onCancel={close} />
      )}
    </SectionShell>
  )
}

type AchievementItemProps = {
  achievement: Achievement
  initiative: Initiative | undefined
  onEdit: () => void
  isPending: boolean
}

function AchievementItem({ achievement, initiative, onEdit, isPending }: AchievementItemProps) {
  return (
    <div
      className={`${styles.item} ${styles.achievementItem} ${styles.clickableItem} ${isPending ? styles.itemPending : ''}`}
      onClick={onEdit}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onEdit() }}
    >
      <div className={styles.itemMain}>
        <div className={styles.itemHeader}>
          <span className={styles.itemTitle}>{achievement.title}</span>
          <Badge type="category" value={achievement.category as AchievementCategory} />
          {initiative && (
            <Link
              href={`/initiatives/${initiative.id}`}
              className={styles.initiativeLink}
              title={initiative.title}
              onClick={(e) => e.stopPropagation()}
            >
              ◎ {initiative.title}
            </Link>
          )}
        </div>
        {achievement.detail && <p className={styles.itemNotes}>{achievement.detail}</p>}
      </div>
    </div>
  )
}
