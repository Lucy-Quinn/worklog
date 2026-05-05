'use client'

import { useTransition } from 'react'
import { SectionShell } from '@/components/ui/SectionShell'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PRForm } from '@/components/forms/PRForm'
import { useSectionState } from '@/hooks/useSectionState'
import { deletePullRequest } from '@/app/actions/pullRequests'
import type { PullRequest, PRStatus } from '@/types'
import styles from '../sections.module.scss'

type PRSectionProps = {
  weekId: string
  items: PullRequest[]
}

export function PRSection({ weekId, items }: PRSectionProps) {
  const { editing, openAdd, openEdit, close } = useSectionState()

  return (
    <SectionShell
      title="Pull Requests"
      count={items.length}
      onAdd={openAdd}
      addLabel="Add PR"
      isAdding={editing.type === 'add'}
    >
      {items.length === 0 && editing.type === 'none' && (
        <EmptyState message="No pull requests logged yet." />
      )}

      {items.map((pr) =>
        editing.type === 'edit' && editing.id === pr.id ? (
          <PRForm key={pr.id} weekId={weekId} initial={pr} onSuccess={close} onCancel={close} />
        ) : (
          <PRItem key={pr.id} pr={pr} weekId={weekId} onEdit={() => openEdit(pr.id)} />
        ),
      )}

      {editing.type === 'add' && (
        <PRForm weekId={weekId} onSuccess={close} onCancel={close} />
      )}
    </SectionShell>
  )
}

type PRItemProps = {
  pr: PullRequest
  weekId: string
  onEdit: () => void
}

function PRItem({ pr, weekId, onEdit }: PRItemProps) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm(`Delete "${pr.title}"?`)) return
    startTransition(async () => { await deletePullRequest(pr.id, weekId) })
  }

  return (
    <div className={`${styles.item} ${isPending ? styles.itemPending : ''}`}>
      <div className={styles.itemMain}>
        <div className={styles.itemHeader}>
          {pr.link ? (
            <a href={pr.link} target="_blank" rel="noopener noreferrer" className={styles.itemTitle}>
              {pr.title}
            </a>
          ) : (
            <span className={styles.itemTitle}>{pr.title}</span>
          )}
          <Badge type="pr-status" value={pr.status as PRStatus} />
        </div>
        {pr.notes && <p className={styles.itemNotes}>{pr.notes}</p>}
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
