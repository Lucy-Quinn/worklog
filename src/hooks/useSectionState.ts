'use client'

import { useState, useTransition } from 'react'

export type EditingState =
  | { type: 'none' }
  | { type: 'add' }
  | { type: 'edit'; id: string }

export function useSectionState() {
  const [editing, setEditing] = useState<EditingState>({ type: 'none' })
  const [isPending, startTransition] = useTransition()

  function openAdd() {
    setEditing({ type: 'add' })
  }

  function openEdit(id: string) {
    setEditing({ type: 'edit', id })
  }

  function close() {
    setEditing({ type: 'none' })
  }

  return { editing, setEditing, openAdd, openEdit, close, isPending, startTransition }
}
