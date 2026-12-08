'use client'

import { useOptimistic, useTransition } from 'react'
import { SectionShell } from '@/components/ui/SectionShell'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { PRForm } from '@/components/forms/PRForm'
import { useSectionState } from '@/hooks/useSectionState'
import { deletePullRequest, updatePullRequest } from '@/app/actions/pullRequests'
import type { PullRequest, PRStatus, Ticket } from '@/types'
import styles from '../sections.module.scss'

type PRSectionProps = {
  weekId: string
  items: PullRequest[]
  tickets: Ticket[]
}

export function PRSection({ weekId, items, tickets }: PRSectionProps) {
  const { editing, openAdd, openEdit, close } = useSectionState()
  const [isDeleting, startDelete] = useTransition()

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return
    startDelete(async () => {
      await deletePullRequest(id, weekId)
      close()
    })
  }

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
          <PRForm
            key={pr.id}
            weekId={weekId}
            tickets={tickets}
            initial={pr}
            onSuccess={close}
            onCancel={close}
            onDelete={() => handleDelete(pr.id, pr.title)}
          />
        ) : (
          <PRItem
            key={pr.id}
            pr={pr}
            tickets={tickets}
            weekId={weekId}
            onEdit={() => openEdit(pr.id)}
            isPending={isDeleting}
          />
        ),
      )}

      {editing.type === 'add' && (
        <PRForm weekId={weekId} tickets={tickets} onSuccess={close} onCancel={close} />
      )}
    </SectionShell>
  )
}

type PRItemProps = {
  pr: PullRequest
  tickets: Ticket[]
  weekId: string
  onEdit: () => void
  isPending: boolean
}

const PRItem = ({ pr, tickets, weekId, onEdit, isPending }: PRItemProps) => {
  const [isUpdatingStatus, startStatusUpdate] = useTransition()
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(pr.status as PRStatus)
  const linkedTicket = pr.ticketId ? tickets.find((ticket) => ticket.id === pr.ticketId) : undefined

  const handleStatusChange = (status: PRStatus) => {
    if (status === pr.status) return
    startStatusUpdate(async () => {
      setOptimisticStatus(status)
      await updatePullRequest(pr.id, weekId, { status })
    })
  }

  return (
    <div
      className={`${styles.item} ${styles.clickableItem} ${isPending ? styles.itemPending : ''}`}
      onClick={onEdit}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => { if (event.key === 'Enter') onEdit() }}
    >
      <div className={styles.itemMain}>
        <div className={styles.itemHeader}>
          {pr.link ? (
            <a
              href={pr.link}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.itemTitle}
              onClick={(event) => event.stopPropagation()}
            >
              {pr.title}
            </a>
          ) : (
            <span className={styles.itemTitle}>{pr.title}</span>
          )}
          {/* Keeps the row's click-to-edit from firing while changing status. */}
          <span
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <Badge type="pr-status" value={optimisticStatus} onChange={handleStatusChange} />
          </span>
          {linkedTicket && (
            <a
              href={linkedTicket.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ticketLink}
              title={linkedTicket.title}
              onClick={(event) => event.stopPropagation()}
            >
              → {linkedTicket.ticketKey}
            </a>
          )}
        </div>
        {pr.notes && <MarkdownContent content={pr.notes} className={styles.itemNotes} />}
      </div>
    </div>
  )
}
