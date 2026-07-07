'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { SectionShell } from '@/components/ui/SectionShell'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { AchievementForm } from '@/components/forms/AchievementForm'
import { useSectionState } from '@/hooks/useSectionState'
import { deleteAchievement } from '@/app/actions/achievements'
import { VALUE_LABEL_MAP } from '@/lib/constants'
import type { Achievement, AchievementCategory, Initiative, PullRequestWithWeek } from '@/types'
import styles from '../sections.module.scss'

type AchievementSectionProps = {
  weekId: string
  items: Achievement[]
  initiatives: Initiative[]
  allPullRequests: PullRequestWithWeek[]
}

export function AchievementSection({ weekId, items, initiatives, allPullRequests }: AchievementSectionProps) {
  const { editing, openAdd, openEdit, close } = useSectionState()
  const [isDeleting, startDelete] = useTransition()

  const handleDelete = (id: string, title: string) => {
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
            allPullRequests={allPullRequests}
            initial={achievement}
            onSuccess={close}
            onCancel={close}
            onDelete={() => handleDelete(achievement.id, achievement.title)}
          />
        ) : (
          <AchievementItem
            key={achievement.id}
            achievement={achievement}
            initiative={initiatives.find((initiative) => initiative.id === achievement.initiativeId)}
            linkedPrs={allPullRequests.filter((pr) => {
              const ids = new Set([...(achievement.prIds ?? []), ...(achievement.prId ? [achievement.prId] : [])])
              return ids.has(pr.id)
            })}
            onEdit={() => openEdit(achievement.id)}
            isPending={isDeleting}
          />
        ),
      )}

      {editing.type === 'add' && (
        <AchievementForm weekId={weekId} initiatives={initiatives} allPullRequests={allPullRequests} onSuccess={close} onCancel={close} />
      )}
    </SectionShell>
  )
}

type AchievementItemProps = {
  achievement: Achievement
  initiative: Initiative | undefined
  linkedPrs: PullRequestWithWeek[]
  onEdit: () => void
  isPending: boolean
}

const AchievementItem = ({ achievement, initiative, linkedPrs, onEdit, isPending }: AchievementItemProps) => {
  return (
    <div
      id={`achievement-${achievement.id}`}
      className={`${styles.item} ${styles.achievementItem} ${styles.clickableItem} ${isPending ? styles.itemPending : ''}`}
      onClick={onEdit}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => { if (event.key === 'Enter') onEdit() }}
    >
      <div className={styles.itemMain}>
        <div className={styles.itemHeader}>
          {achievement.isHighlight && <span className={styles.highlightStar}>★</span>}
          <span className={styles.itemTitle}>{achievement.title}</span>
          <Badge type="category" value={achievement.category as AchievementCategory} />
          {(achievement.companyValues ?? []).map((companyValue) => (
            <span key={companyValue} className={styles.valueTag}>{VALUE_LABEL_MAP[companyValue] ?? companyValue}</span>
          ))}
          {initiative && (
            <Link
              href={`/initiatives/${initiative.id}`}
              className={styles.initiativeLink}
              title={initiative.title}
              onClick={(event) => event.stopPropagation()}
            >
              ◎ {initiative.title}
            </Link>
          )}
          {linkedPrs.map((pr) =>
            pr.link ? (
              <a
                key={pr.id}
                href={pr.link}
                className={styles.prLink}
                title={pr.title}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => event.stopPropagation()}
              >
                ⤷ {pr.title}
              </a>
            ) : (
              <span key={pr.id} className={styles.prLink}>⤷ {pr.title}</span>
            ),
          )}
        </div>
        {achievement.detail && <MarkdownContent content={achievement.detail} className={styles.itemNotes} />}
      </div>
    </div>
  )
}
