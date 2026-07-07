'use client'

import { useState, useTransition } from 'react'
import { FormShell } from '@/components/ui/FormShell'
import { RichTextarea } from '@/components/ui/RichTextarea'
import { createNote, updateNote } from '@/app/actions/notes'
import type { Note } from '@/types'
import styles from '../forms.module.scss'

type NoteFormProps = {
  weekId: string
  initial?: Note
  onSuccess: () => void
  onCancel: () => void
  onDelete?: () => void
}

export function NoteForm({ weekId, initial, onSuccess, onCancel, onDelete }: NoteFormProps) {
  const [content, setContent] = useState(initial?.content ?? '')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!content.trim()) return

    setError('')
    startTransition(async () => {
      const result = initial
        ? await updateNote(initial.id, weekId, content.trim())
        : await createNote(weekId, content.trim())

      if (result.success) onSuccess()
      else setError(result.error)
    })
  }

  return (
    <FormShell
      onSubmit={handleSubmit}
      isPending={isPending}
      submitLabel={initial ? 'Save changes' : 'Add note'}
      submitDisabled={!content.trim()}
      onCancel={onCancel}
      onDelete={initial && onDelete ? onDelete : undefined}
      error={error}
    >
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
    </FormShell>
  )
}
