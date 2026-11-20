'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { FormShell } from '@/components/ui/FormShell'
import { RichTextarea } from '@/components/ui/RichTextarea'
import { isEndBeforeStart } from '@/lib/utils'
import { createInitiative, updateInitiative } from '@/app/actions/initiatives'
import type { Initiative, InitiativeStatus } from '@/types'
import { Select } from '@/components/ui/Select'
import styles from '../forms.module.scss'

type InitiativeFormProps = {
  initial?: Initiative
  onSuccess: () => void
  onCancel: () => void
  onDelete?: () => void
}

const STATUSES: { value: InitiativeStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'COMPLETED', label: 'Completed' },
]

const toDateInput = (date: Date | undefined | null): string => {
  if (!date) return ''
  return new Date(date).toISOString().slice(0, 10)
}

const todayString = (): string => new Date().toISOString().slice(0, 10)

export function InitiativeForm({ initial, onSuccess, onCancel, onDelete }: InitiativeFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [status, setStatus] = useState<InitiativeStatus>((initial?.status as InitiativeStatus | undefined) ?? 'ACTIVE')
  const [startedAt, setStartedAt] = useState(toDateInput(initial?.startedAt) || todayString())
  const [completedAt, setCompletedAt] = useState(toDateInput(initial?.completedAt))
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleStatusChange = (newStatus: InitiativeStatus) => {
    setStatus(newStatus)
    if (newStatus === 'COMPLETED' && !completedAt) setCompletedAt(todayString())
    if (newStatus === 'ACTIVE') setCompletedAt('')
  }

  const hasInvalidDates = status === 'COMPLETED' && isEndBeforeStart(startedAt, completedAt)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim() || hasInvalidDates) return

    setError('')
    startTransition(async () => {
      let resolvedCompletedAt: Date | null | undefined
      if (status === 'COMPLETED' && completedAt) resolvedCompletedAt = new Date(completedAt)
      else if (status === 'ACTIVE') resolvedCompletedAt = null

      const data = {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        startedAt: startedAt ? new Date(startedAt) : undefined,
        completedAt: resolvedCompletedAt,
      }
      const result = initial
        ? await updateInitiative(initial.id, data)
        : await createInitiative(data)

      if (result.success) {
        onSuccess()
        if (!initial) router.push(`/initiatives/${result.data.id}`)
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <FormShell
      onSubmit={handleSubmit}
      isPending={isPending}
      submitLabel={initial ? 'Save changes' : 'Add initiative'}
      submitDisabled={!title.trim() || hasInvalidDates}
      onCancel={onCancel}
      onDelete={initial && onDelete ? onDelete : undefined}
      error={hasInvalidDates ? 'The completed date cannot be before the start date.' : error}
    >
      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="init-title">Title *</label>
          <input
            id="init-title"
            className={styles.input}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Mobile Optimisation Sprint"
            required
            autoFocus
          />
        </div>
        <div className={styles.field} style={{ flex: '0 0 130px' }}>
          <label className={styles.label} htmlFor="init-status">Status</label>
          <Select
            id="init-status"
            value={status}
            options={STATUSES}
            onChange={handleStatusChange}
          />
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="init-started">Started</label>
          <input
            id="init-started"
            type="date"
            className={styles.input}
            value={startedAt}
            max={status === 'COMPLETED' && completedAt ? completedAt : undefined}
            onChange={(event) => setStartedAt(event.target.value)}
          />
        </div>
        {status === 'COMPLETED' && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="init-completed">Completed</label>
            <input
              id="init-completed"
              type="date"
              className={styles.input}
              value={completedAt}
              min={startedAt || undefined}
              onChange={(event) => setCompletedAt(event.target.value)}
            />
          </div>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="init-description">Description (optional)</label>
        <RichTextarea
          id="init-description"
          value={description}
          onChange={setDescription}
          placeholder="What's the goal of this initiative? Why does it matter?"
          rows={3}
        />
      </div>
    </FormShell>
  )
}
