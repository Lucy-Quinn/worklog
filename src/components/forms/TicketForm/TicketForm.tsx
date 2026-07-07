'use client'

import { useState, useTransition } from 'react'
import { FormShell } from '@/components/ui/FormShell'
import { RichTextarea } from '@/components/ui/RichTextarea'
import { createTicket, updateTicket } from '@/app/actions/tickets'
import type { Ticket } from '@/types'
import styles from '../forms.module.scss'

type TicketFormProps = {
  weekId: string
  initial?: Ticket
  onSuccess: () => void
  onCancel: () => void
  onDelete?: () => void
}

export function TicketForm({ weekId, initial, onSuccess, onCancel, onDelete }: TicketFormProps) {
  const [ticketKey, setTicketKey] = useState(initial?.ticketKey ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [url, setUrl] = useState(initial?.url ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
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

      if (result.success) onSuccess()
      else setError(result.error)
    })
  }

  const isInvalid = !ticketKey.trim() || !title.trim() || !url.trim()

  return (
    <FormShell
      onSubmit={handleSubmit}
      isPending={isPending}
      submitLabel={initial ? 'Save changes' : 'Add ticket'}
      submitDisabled={isInvalid}
      onCancel={onCancel}
      onDelete={initial && onDelete ? onDelete : undefined}
      error={error}
    >
      <div className={styles.row}>
        <div className={styles.field} style={{ flex: '0 0 130px' }}>
          <label className={styles.label} htmlFor="ticket-key">Ticket key *</label>
          <input
            id="ticket-key"
            className={styles.input}
            value={ticketKey}
            onChange={(event) => setTicketKey(event.target.value)}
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
            onChange={(event) => setTitle(event.target.value)}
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
          onChange={(event) => {
            const urlValue = event.target.value
            setUrl(urlValue)
            if (!ticketKey.trim()) {
              const match = urlValue.match(/\/browse\/([A-Z][A-Z0-9]+-\d+)/i)
              if (match?.[1]) setTicketKey(match[1].toUpperCase())
            }
          }}
          placeholder="https://yourorg.atlassian.net/browse/..."
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="ticket-notes">Notes (optional)</label>
        <RichTextarea
          id="ticket-notes"
          value={notes}
          onChange={setNotes}
          placeholder="Any context worth remembering"
          rows={2}
        />
      </div>
    </FormShell>
  )
}
