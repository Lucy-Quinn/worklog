'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/Button'
import { RichTextarea } from '@/components/ui/RichTextarea'
import { createNote, updateNote } from '@/app/actions/notes'
import type { Note } from '@/types'
import styles from '../forms.module.scss'

type NoteFormProps = {
  weekId: string
  initial?: Note
  onSuccess: () => void
  onCancel: () => void
}

export function NoteForm({ weekId, initial, onSuccess, onCancel }: NoteFormProps) {
  const [content, setContent] = useState(initial?.content ?? '')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return

    setError('')
    startTransition(async () => {
      const result = initial
        ? await updateNote(initial.id, weekId, content.trim())
        : await createNote(weekId, content.trim())

      if (result.success) {
        onSuccess()
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="note-content">Note *</label>
        <RichTextarea
          id="note-content"
          value={content}
          onChange={setContent}
          placeholder="Jot down a thought, a blocker, a reminder, or anything worth keeping…"
          rows={4}
          aria-label="Note content"
        />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button type="submit" size="sm" disabled={isPending || !content.trim()}>
          {isPending ? 'Saving…' : initial ? 'Save changes' : 'Add note'}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
