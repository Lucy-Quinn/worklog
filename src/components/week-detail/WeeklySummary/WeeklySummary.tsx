'use client'

import { useState, useCallback, useRef } from 'react'
import { updateWeekSummary } from '@/app/actions/weeks'
import { useAutosave } from '@/hooks/useAutosave'
import { RichTextarea } from '@/components/ui/RichTextarea'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { formatDateTime } from '@/lib/utils'
import styles from './WeeklySummary.module.scss'

type WeeklySummaryProps = {
  weekId: string
  initialSummary: string | null
  createdAt: Date
  updatedAt: Date
}

export function WeeklySummary({ weekId, initialSummary, createdAt, updatedAt }: WeeklySummaryProps) {
  const [value, setValue] = useState(initialSummary ?? '')
  const [isEditing, setIsEditing] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<Date>(updatedAt)
  // Prevent the blur handler firing when the click is on the toolbar
  const wrapperRef = useRef<HTMLDivElement>(null)

  const save = useCallback(
    async (v: string) => {
      await updateWeekSummary(weekId, v)
      setLastSavedAt(new Date())
    },
    [weekId],
  )

  const saveState = useAutosave(value, save)

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    // Only exit editing if focus has left the entire wrapper (e.g. not just toolbar → textarea)
    if (!wrapperRef.current?.contains(event.relatedTarget as Node)) {
      setIsEditing(false)
    }
  }

  const wasEdited = Math.abs(lastSavedAt.getTime() - createdAt.getTime()) > 5000

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <h2 className={styles.title}>Weekly Summary</h2>
        <div className={styles.headerRight}>
          <span className={styles.meta}>
            {saveState === 'saving' && <span className={styles.saving}>Saving…</span>}
            {saveState === 'saved' && <span className={styles.saved}>✓ Saved</span>}
            {saveState === 'idle' && wasEdited && (
              <span className={styles.lastEdited}>Edited {formatDateTime(lastSavedAt)}</span>
            )}
          </span>
        </div>
      </div>

      <div className={styles.history}>
        <span className={styles.historyItem}>Created {formatDateTime(createdAt)}</span>
        {wasEdited && (
          <span className={styles.historyItem}>· Last saved {formatDateTime(lastSavedAt)}</span>
        )}
      </div>

      {isEditing ? (
        <div ref={wrapperRef} onBlur={handleBlur}>
          <RichTextarea
            id="weekly-summary"
            value={value}
            onChange={setValue}
            placeholder="How did the week go overall? What were the main themes? What do you want to remember?"
            rows={5}
            aria-label="Weekly summary"
            autoFocus
          />
        </div>
      ) : (
        <div
          className={styles.preview}
          onClick={() => setIsEditing(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setIsEditing(true) }}
          aria-label="Click to edit weekly summary"
        >
          {value.trim() ? (
            <MarkdownContent content={value} />
          ) : (
            <span className={styles.placeholder}>
              How did the week go overall? What were the main themes? What do you want to remember?
            </span>
          )}
        </div>
      )}
    </div>
  )
}
