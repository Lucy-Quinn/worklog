'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createWeek } from '@/app/actions/weeks'
import styles from './Sidebar.module.scss'

export function AddPastWeek() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Max date = yesterday (past weeks only)
  const today = new Date()
  today.setDate(today.getDate() - 1)
  const maxDate = today.toISOString().slice(0, 10)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!date) return
    setError(null)
    startTransition(async () => {
      const result = await createWeek(new Date(date))
      if (result.success) {
        setOpen(false)
        setDate('')
        router.push(`/weeks/${result.data.id}`)
      } else {
        setError(result.error)
      }
    })
  }

  if (!open) {
    return (
      <button className={styles.addPastWeekToggle} onClick={() => setOpen(true)}>
        + Add a past week
      </button>
    )
  }

  return (
    <form className={styles.addPastWeekForm} onSubmit={handleSubmit}>
      <span className={styles.addPastWeekLabel}>Pick any date in that week</span>
      <input
        type="date"
        className={styles.dateInput}
        value={date}
        max={maxDate}
        onChange={(event) => { setDate(event.target.value); setError(null) }}
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
      />
      {error && <span className={styles.addPastWeekError}>{error}</span>}
      <div className={styles.addPastWeekActions}>
        <button type="submit" className={styles.addPastWeekSubmit} disabled={!date || isPending}>
          {isPending ? 'Adding…' : 'Add week'}
        </button>
        <button
          type="button"
          className={styles.addPastWeekCancel}
          onClick={() => { setOpen(false); setDate(''); setError(null) }}
          disabled={isPending}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
