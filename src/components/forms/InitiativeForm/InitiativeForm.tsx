'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { FormShell } from '@/components/ui/FormShell'
import { RichTextarea } from '@/components/ui/RichTextarea'
import { createInitiative, updateInitiative } from '@/app/actions/initiatives'
import type { Initiative, InitiativeStatus } from '@/types'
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

function toDateInput(d: Date | undefined | null): string {
  if (!d) return ''
  return new Date(d).toISOString().slice(0, 10)
}

function todayString(): string {
  return new Date().toISOString().slice(0, 10)
}

export function InitiativeForm({ initial, onSuccess, onCancel, onDelete }: InitiativeFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [status, setStatus] = useState<InitiativeStatus>((initial?.status as InitiativeStatus | undefined) ?? 'ACTIVE')
  const [startedAt, setStartedAt] = useState(toDateInput(initial?.startedAt) || todayString())
  const [completedAt, setCompletedAt] = useState(toDateInput(initial?.completedAt))
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleStatusChange(newStatus: InitiativeStatus) {
    setStatus(newStatus)
    if (newStatus === 'COMPLETED' && !completedAt) setCompletedAt(todayString())
    if (newStatus === 'ACTIVE') setCompletedAt('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    setError('')
    startTransition(async () => {
      const data = {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        startedAt: startedAt ? new Date(startedAt) : undefined,
        completedAt: status === 'COMPLETED' && completedAt ? new Date(completedAt) : (status === 'ACTIVE' ? null : undefined),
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
      submitDisabled={!title.trim()}
      onCancel={onCancel}
      onDelete={initial && onDelete ? onDelete : undefined}
      error={error}
    >
      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="init-title">Title *</label>
          <input
            id="init-title"
            className={styles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Mobile Optimisation Sprint"
            required
            autoFocus
          />
        </div>
        <div className={styles.field} style={{ flex: '0 0 130px' }}>
          <label className={styles.label} htmlFor="init-status">Status</label>
          <select
            id="init-status"
            className={styles.select}
            value={status}
            onChange={(e) => handleStatusChange(e.target.value as InitiativeStatus)}
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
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
            onChange={(e) => setStartedAt(e.target.value)}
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
              onChange={(e) => setCompletedAt(e.target.value)}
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
