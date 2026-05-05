'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { formatWeekRange } from '@/lib/utils'
import { deleteWeek } from '@/app/actions/weeks'
import styles from './WeekHeader.module.scss'

type WeekHeaderProps = {
  weekStart: Date
  weekId: string
  prCount: number
  ticketCount: number
  achievementCount: number
  noteCount: number
}

export function WeekHeader({
  weekStart,
  weekId,
  prCount,
  ticketCount,
  achievementCount,
  noteCount,
}: WeekHeaderProps) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [isPending, startTransition] = useTransition()

  const range = formatWeekRange(weekStart)

  const totalItems = prCount + ticketCount + achievementCount + noteCount

  function handleDelete() {
    startTransition(async () => {
      await deleteWeek(weekId)
      router.push('/')
    })
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.meta}>
          <span className={styles.label}>Week</span>
          <h1 className={styles.range}>{range}</h1>
        </div>

        {!confirming && (
          <button
            className={styles.moreButton}
            onClick={() => setConfirming(true)}
            title="Week options"
            aria-label="Week options"
          >
            ···
          </button>
        )}

        {confirming && (
          <button
            className={styles.cancelMenuButton}
            onClick={() => setConfirming(false)}
            aria-label="Cancel"
          >
            ✕
          </button>
        )}
      </div>

      {confirming && (
        <div className={styles.confirmBanner} role="alert">
          <div className={styles.confirmContent}>
            <span className={styles.confirmIcon}>⚠</span>
            <div className={styles.confirmText}>
              <strong>Delete this week?</strong>
              <span className={styles.confirmDetail}>
                This will permanently remove the week and all its data
                {totalItems > 0 && (
                  <> — {[
                    prCount > 0 && `${prCount} PR${prCount !== 1 ? 's' : ''}`,
                    ticketCount > 0 && `${ticketCount} ticket${ticketCount !== 1 ? 's' : ''}`,
                    achievementCount > 0 && `${achievementCount} achievement${achievementCount !== 1 ? 's' : ''}`,
                    noteCount > 0 && `${noteCount} note${noteCount !== 1 ? 's' : ''}`,
                  ].filter(Boolean).join(', ')}</>
                )}
                . This cannot be undone.
              </span>
            </div>
          </div>
          <div className={styles.confirmActions}>
            <button
              className={styles.cancelButton}
              onClick={() => setConfirming(false)}
              disabled={isPending}
            >
              Keep week
            </button>
            <button
              className={styles.deleteButton}
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? 'Deleting…' : 'Delete week'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
