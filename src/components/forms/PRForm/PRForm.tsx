'use client'

import { useState, useTransition } from 'react'
import { FormShell } from '@/components/ui/FormShell'
import { RichTextarea } from '@/components/ui/RichTextarea'
import { createPullRequest, updatePullRequest } from '@/app/actions/pullRequests'
import type { PullRequest, PRStatus, Ticket } from '@/types'
import styles from '../forms.module.scss'

type PRFormProps = {
  weekId: string
  tickets: Ticket[]
  initial?: PullRequest
  onSuccess: () => void
  onCancel: () => void
  onDelete?: () => void
}

const PR_STATUSES: { value: PRStatus; label: string }[] = [
  { value: 'OPENED', label: 'Opened' },
  { value: 'REVIEWED', label: 'Reviewed' },
  { value: 'MERGED', label: 'Merged' },
]

export function PRForm({ weekId, tickets, initial, onSuccess, onCancel, onDelete }: PRFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [link, setLink] = useState(initial?.link ?? '')
  const [status, setStatus] = useState<PRStatus>((initial?.status as PRStatus | undefined) ?? 'OPENED')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [ticketId, setTicketId] = useState<string>(initial?.ticketId ?? '')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleTicketChange(newId: string) {
    setTicketId(newId)
    if (newId && !title.trim()) {
      const ticket = tickets.find((t) => t.id === newId)
      if (ticket) setTitle(ticket.title)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    setError('')
    startTransition(async () => {
      const data = {
        title: title.trim(),
        link: link.trim() || undefined,
        status,
        notes: notes.trim() || undefined,
        ticketId: ticketId || null,
      }
      const result = initial
        ? await updatePullRequest(initial.id, weekId, data)
        : await createPullRequest(weekId, data)

      if (result.success) onSuccess()
      else setError(result.error)
    })
  }

  return (
    <FormShell
      onSubmit={handleSubmit}
      isPending={isPending}
      submitLabel={initial ? 'Save changes' : 'Add PR'}
      submitDisabled={!title.trim()}
      onCancel={onCancel}
      onDelete={initial && onDelete ? onDelete : undefined}
      error={error}
    >
      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pr-title">Title *</label>
          <input
            id="pr-title"
            className={styles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Refactor auth middleware"
            required
            autoFocus
          />
        </div>
        <div className={styles.field} style={{ flex: '0 0 130px' }}>
          <label className={styles.label} htmlFor="pr-status">Status</label>
          <select
            id="pr-status"
            className={styles.select}
            value={status}
            onChange={(e) => setStatus(e.target.value as PRStatus)}
          >
            {PR_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="pr-link">Link (optional)</label>
        <input
          id="pr-link"
          className={styles.input}
          type="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://github.com/..."
        />
      </div>

      {tickets.length > 0 && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pr-ticket">Linked Jira ticket (optional)</label>
          <select
            id="pr-ticket"
            className={styles.select}
            value={ticketId}
            onChange={(e) => handleTicketChange(e.target.value)}
          >
            <option value="">— No linked ticket —</option>
            {tickets.map((t) => (
              <option key={t.id} value={t.id}>{t.ticketKey} · {t.title}</option>
            ))}
          </select>
        </div>
      )}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="pr-notes">Notes (optional)</label>
        <RichTextarea
          id="pr-notes"
          value={notes}
          onChange={setNotes}
          placeholder="Any context worth remembering"
          rows={2}
        />
      </div>
    </FormShell>
  )
}
