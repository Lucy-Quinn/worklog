'use client'

import { useTransition } from 'react'
import { SectionShell } from '@/components/ui/SectionShell'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { TicketForm } from '@/components/forms/TicketForm'
import { useSectionState } from '@/hooks/useSectionState'
import { deleteTicket } from '@/app/actions/tickets'
import type { Ticket } from '@/types'
import styles from '../sections.module.scss'

type TicketSectionProps = {
  weekId: string
  items: Ticket[]
}

export function TicketSection({ weekId, items }: TicketSectionProps) {
  const { editing, openAdd, openEdit, close } = useSectionState()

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

      {items.map((ticket) =>
        editing.type === 'edit' && editing.id === ticket.id ? (
          <TicketForm key={ticket.id} weekId={weekId} initial={ticket} onSuccess={close} onCancel={close} />
        ) : (
          <TicketItem key={ticket.id} ticket={ticket} weekId={weekId} onEdit={() => openEdit(ticket.id)} />
        ),
      )}

      {editing.type === 'add' && (
        <TicketForm weekId={weekId} onSuccess={close} onCancel={close} />
      )}
    </SectionShell>
  )
}

type TicketItemProps = {
  ticket: Ticket
  weekId: string
  onEdit: () => void
}

function TicketItem({ ticket, weekId, onEdit }: TicketItemProps) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm(`Delete ticket "${ticket.ticketKey}"?`)) return
    startTransition(async () => { await deleteTicket(ticket.id, weekId) })
  }

  return (
    <div className={`${styles.item} ${isPending ? styles.itemPending : ''}`}>
      <div className={styles.itemMain}>
        <div className={styles.itemHeader}>
          <a
            href={ticket.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.ticketKey}
          >
            {ticket.ticketKey}
          </a>
          <span className={styles.itemTitle}>{ticket.title}</span>
        </div>
        {ticket.notes && <p className={styles.itemNotes}>{ticket.notes}</p>}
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
