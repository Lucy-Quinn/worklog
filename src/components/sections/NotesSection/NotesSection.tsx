'use client'

import { useState, useTransition } from 'react'
import { SectionShell } from '@/components/ui/SectionShell'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { NoteForm } from '@/components/forms/NoteForm'
import { useSectionState } from '@/hooks/useSectionState'
import { deleteNote, polishNote } from '@/app/actions/notes'
import { formatDateTime } from '@/lib/utils'
import type { Note } from '@/types'
import styles from '../sections.module.scss'

type NotesSectionProps = {
  weekId: string
  items: Note[]
}

export function NotesSection({ weekId, items }: NotesSectionProps) {
  const { editing, openAdd, openEdit, close } = useSectionState()

  return (
    <SectionShell
      title="Running Notes"
      count={items.length}
      onAdd={openAdd}
      addLabel="Add note"
      isAdding={editing.type === 'add'}
    >
      {items.length === 0 && editing.type === 'none' && (
        <EmptyState message="No notes yet. Use this for blockers, reminders, or quick thoughts." />
      )}

      {items.map((note) =>
        editing.type === 'edit' && editing.id === note.id ? (
          <NoteForm key={note.id} weekId={weekId} initial={note} onSuccess={close} onCancel={close} />
        ) : (
          <NoteItem key={note.id} note={note} weekId={weekId} onEdit={() => openEdit(note.id)} />
        ),
      )}

      {editing.type === 'add' && (
        <NoteForm weekId={weekId} onSuccess={close} onCancel={close} />
      )}
    </SectionShell>
  )
}

type NoteItemProps = {
  note: Note
  weekId: string
  onEdit: () => void
}

function NoteItem({ note, weekId, onEdit }: NoteItemProps) {
  const [isPending, startTransition] = useTransition()
  const [isPolishing, setIsPolishing] = useTransition()
  const [polishError, setPolishError] = useState<string | null>(null)

  function handleDelete() {
    if (!confirm('Delete this note?')) return
    startTransition(async () => { await deleteNote(note.id, weekId) })
  }

  function handlePolish() {
    setPolishError(null)
    setIsPolishing(async () => {
      const result = await polishNote(note.id, weekId)
      if (!result.success) {
        console.error('[Polish note]', result.error)
        setPolishError('Something went wrong while polishing. Please try again.')
      }
    })
  }

  const busy = isPending || isPolishing

  return (
    <div className={`${styles.noteItem} ${busy ? styles.itemPending : ''}`}>
      <MarkdownContent content={note.content} className={styles.noteContent} />
      {polishError && (
        <span className={styles.polishError}>{polishError}</span>
      )}
      <div className={styles.noteMeta}>
        <span className={styles.noteTime}>
          Created {formatDateTime(note.createdAt)}
          {Math.abs(note.updatedAt.getTime() - note.createdAt.getTime()) > 5000 && (
            <span className={styles.noteEdited}> · edited {formatDateTime(note.updatedAt)}</span>
          )}
        </span>
        <div className={styles.itemControls} style={{ opacity: 1, position: 'static', marginLeft: 0 }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePolish}
            disabled={busy}
            title="Rewrite professionally with AI"
          >
            {isPolishing ? 'Polishing…' : '✦ Polish'}
          </Button>
          <Button variant="ghost" size="sm" onClick={onEdit} disabled={busy} title="Edit">
            ✎
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete} disabled={busy} title="Delete">
            ✕
          </Button>
        </div>
      </div>
    </div>
  )
}
