'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/Button'
import { createPullRequest, updatePullRequest } from '@/app/actions/pullRequests'
import type { PullRequest, PRStatus } from '@/types'
import styles from '../forms.module.scss'

type PRFormProps = {
  weekId: string
  initial?: PullRequest
  onSuccess: () => void
  onCancel: () => void
}

const PR_STATUSES: { value: PRStatus; label: string }[] = [
  { value: 'OPENED', label: 'Opened' },
  { value: 'REVIEWED', label: 'Reviewed' },
  { value: 'MERGED', label: 'Merged' },
]

export function PRForm({ weekId, initial, onSuccess, onCancel }: PRFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [link, setLink] = useState(initial?.link ?? '')
  const [status, setStatus] = useState<PRStatus>((initial?.status as PRStatus | undefined) ?? 'OPENED')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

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
      }
      const result = initial
        ? await updatePullRequest(initial.id, weekId, data)
        : await createPullRequest(weekId, data)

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

      <div className={styles.field}>
        <label className={styles.label} htmlFor="pr-notes">Notes (optional)</label>
        <textarea
          id="pr-notes"
          className={styles.textarea}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any context worth remembering"
          rows={2}
        />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button type="submit" size="sm" disabled={isPending || !title.trim()}>
          {isPending ? 'Saving…' : initial ? 'Save changes' : 'Add PR'}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
