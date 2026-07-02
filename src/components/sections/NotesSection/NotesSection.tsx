'use client'

import { useTransition } from 'react'
import { SectionShell } from '@/components/ui/SectionShell'
import { EmptyState } from '@/components/ui/EmptyState'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { NoteForm } from '@/components/forms/NoteForm'
import { useSectionState } from '@/hooks/useSectionState'
import { deleteNote } from '@/app/actions/notes'
import { formatDateTime } from '@/lib/utils'
import type { Note } from '@/types'
import styles from '../sections.module.scss'

type NotesSectionProps = {
  weekId: string
  items: Note[]
}

export function NotesSection({ weekId, items }: NotesSectionProps) {
  const { editing, openAdd, openEdit, close } = useSectionState()
  const [isDeleting, startDelete] = useTransition()

  function handleDelete(id: string) {
    if (!confirm('Delete this note?')) return
    startDelete(async () => {
      await deleteNote(id, weekId)
      close()
    })
  }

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
          <NoteForm
            key={note.id}
            weekId={weekId}
            initial={note}
            onSuccess={close}
            onCancel={close}
            onDelete={() => handleDelete(note.id)}
          />
        ) : (
          <NoteItem
            key={note.id}
            note={note}
            weekId={weekId}
            onEdit={() => openEdit(note.id)}
            isPending={isDeleting}
          />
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
  isPending: boolean
}

function NoteItem({ note, weekId: _weekId, onEdit, isPending }: NoteItemProps) {
  return (
    <div
      className={`${styles.noteItem} ${styles.clickableItem} ${isPending ? styles.itemPending : ''}`}
      onClick={onEdit}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onEdit() }}
    >
      <MarkdownContent content={note.content} className={styles.noteContent} />
      <div className={styles.noteMeta}>
        <span className={styles.noteTime}>
          Created {formatDateTime(note.createdAt)}
          {Math.abs(note.updatedAt.getTime() - note.createdAt.getTime()) > 5000 && (
            <span className={styles.noteEdited}> · edited {formatDateTime(note.updatedAt)}</span>
          )}
        </span>
      </div>
    </div>
  )
}
