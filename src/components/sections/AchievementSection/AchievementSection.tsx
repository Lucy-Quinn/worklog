'use client'

import { useTransition } from 'react'
import { SectionShell } from '@/components/ui/SectionShell'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { AchievementForm } from '@/components/forms/AchievementForm'
import { useSectionState } from '@/hooks/useSectionState'
import { deleteAchievement } from '@/app/actions/achievements'
import type { Achievement, AchievementCategory } from '@/types'
import styles from '../sections.module.scss'

type AchievementSectionProps = {
  weekId: string
  items: Achievement[]
}

export function AchievementSection({ weekId, items }: AchievementSectionProps) {
  const { editing, openAdd, openEdit, close } = useSectionState()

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
            initial={achievement}
            onSuccess={close}
            onCancel={close}
          />
        ) : (
          <AchievementItem
            key={achievement.id}
            achievement={achievement}
            weekId={weekId}
            onEdit={() => openEdit(achievement.id)}
          />
        ),
      )}

      {editing.type === 'add' && (
        <AchievementForm weekId={weekId} onSuccess={close} onCancel={close} />
      )}
    </SectionShell>
  )
}

type AchievementItemProps = {
  achievement: Achievement
  weekId: string
  onEdit: () => void
}

function AchievementItem({ achievement, weekId, onEdit }: AchievementItemProps) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm(`Delete "${achievement.title}"?`)) return
    startTransition(async () => { await deleteAchievement(achievement.id, weekId) })
  }

  return (
    <div className={`${styles.item} ${styles.achievementItem} ${isPending ? styles.itemPending : ''}`}>
      <div className={styles.itemMain}>
        <div className={styles.itemHeader}>
          <span className={styles.itemTitle}>{achievement.title}</span>
          <Badge type="category" value={achievement.category as AchievementCategory} />
        </div>
        {achievement.detail && <p className={styles.itemNotes}>{achievement.detail}</p>}
      </div>
      <div className={styles.itemControls}>
        <Button variant="ghost" size="sm" onClick={onEdit} title="Edit">
          ✎
        </Button>
        <Button variant="danger" size="sm" onClick={handleDelete} disabled={isPending} title="Delete">
          ✕
        </Button>
      </div>
    </div>
  )
}
