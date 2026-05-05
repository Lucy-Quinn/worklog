'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/Button'
import { createTicket, updateTicket } from '@/app/actions/tickets'
import type { Ticket } from '@/types'
import styles from '../forms.module.scss'

type TicketFormProps = {
  weekId: string
  initial?: Ticket
  onSuccess: () => void
  onCancel: () => void
}

export function TicketForm({ weekId, initial, onSuccess, onCancel }: TicketFormProps) {
  const [ticketKey, setTicketKey] = useState(initial?.ticketKey ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [url, setUrl] = useState(initial?.url ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!ticketKey.trim() || !title.trim() || !url.trim()) return

    setError('')
    startTransition(async () => {
      const data = {
        ticketKey: ticketKey.trim().toUpperCase(),
        title: title.trim(),
        url: url.trim(),
        notes: notes.trim() || undefined,
      }
      const result = initial
        ? await updateTicket(initial.id, weekId, data)
        : await createTicket(weekId, data)

      if (result.success) {
        onSuccess()
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.row}>
        <div className={styles.field} style={{ flex: '0 0 130px' }}>
          <label className={styles.label} htmlFor="ticket-key">Ticket key *</label>
          <input
            id="ticket-key"
            className={styles.input}
            value={ticketKey}
            onChange={(e) => setTicketKey(e.target.value)}
            placeholder="AUTH-142"
            required
            autoFocus
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="ticket-title">Title *</label>
          <input
            id="ticket-title"
            className={styles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Brief description of the ticket"
            required
          />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="ticket-url">Jira URL *</label>
        <input
          id="ticket-url"
          className={styles.input}
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://yourorg.atlassian.net/browse/..."
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="ticket-notes">Notes (optional)</label>
        <textarea
          id="ticket-notes"
          className={styles.textarea}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any context worth remembering"
          rows={2}
        />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button type="submit" size="sm" disabled={isPending || !ticketKey.trim() || !title.trim() || !url.trim()}>
          {isPending ? 'Saving…' : initial ? 'Save changes' : 'Add ticket'}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
