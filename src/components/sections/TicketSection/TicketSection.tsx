'use client'

import { useTransition } from 'react'
import { SectionShell } from '@/components/ui/SectionShell'
import { EmptyState } from '@/components/ui/EmptyState'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { TicketForm } from '@/components/forms/TicketForm'
import { useSectionState } from '@/hooks/useSectionState'
import { deleteTicket } from '@/app/actions/tickets'
import type { Ticket, PullRequest } from '@/types'
import styles from '../sections.module.scss'

type TicketSectionProps = {
  weekId: string
  items: Ticket[]
  pullRequests: PullRequest[]
}

export function TicketSection({ weekId, items, pullRequests }: TicketSectionProps) {
  const { editing, openAdd, openEdit, close } = useSectionState()
  const [isDeleting, startDelete] = useTransition()

  const handleDelete = (id: string, ticketKey: string) => {
    if (!confirm(`Delete ticket "${ticketKey}"?`)) return
    startDelete(async () => {
      await deleteTicket(id, weekId)
      close()
    })
  }

  return (
    <SectionShell
      title="Jira Tickets"
      count={items.length}
      onAdd={openAdd}
      addLabel="Add ticket"
      isAdding={editing.type === 'add'}
    >
      {items.length === 0 && editing.type === 'none' && (
        <EmptyState message="No tickets logged yet." />
      )}

      {items.map((ticket) => {
        const linkedPRs = pullRequests.filter((pullRequest) => pullRequest.ticketId === ticket.id)
        return editing.type === 'edit' && editing.id === ticket.id ? (
          <TicketForm
            key={ticket.id}
            weekId={weekId}
            initial={ticket}
            onSuccess={close}
            onCancel={close}
            onDelete={() => handleDelete(ticket.id, ticket.ticketKey)}
          />
        ) : (
          <TicketItem
            key={ticket.id}
            ticket={ticket}
            linkedPRs={linkedPRs}
            onEdit={() => openEdit(ticket.id)}
            isPending={isDeleting}
          />
        )
      })}

      {editing.type === 'add' && (
        <TicketForm weekId={weekId} onSuccess={close} onCancel={close} />
      )}
    </SectionShell>
  )
}

type TicketItemProps = {
  ticket: Ticket
  linkedPRs: PullRequest[]
  onEdit: () => void
  isPending: boolean
}

const TicketItem = ({ ticket, linkedPRs, onEdit, isPending }: TicketItemProps) => {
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
          <a
            href={ticket.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.ticketKey}
            onClick={(event) => event.stopPropagation()}
          >
            {ticket.ticketKey}
          </a>
          <span className={styles.itemTitle}>{ticket.title}</span>
          {linkedPRs.length > 0 && (
            <span className={styles.prCount} title={linkedPRs.map((linkedPR) => linkedPR.title).join('\n')}>
              {linkedPRs.length} PR{linkedPRs.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        {ticket.notes && <MarkdownContent content={ticket.notes} className={styles.itemNotes} />}
      </div>
    </div>
  )
}
