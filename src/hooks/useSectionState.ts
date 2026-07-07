'use client'

import { useState, useTransition } from 'react'

export type EditingState =
  | { type: 'none' }
  | { type: 'add' }
  | { type: 'edit'; id: string }

export function useSectionState() {
  const [editing, setEditing] = useState<EditingState>({ type: 'none' })
  const [isPending, startTransition] = useTransition()

  const openAdd = () => {
    setEditing({ type: 'add' })
  }

  const openEdit = (id: string) => {
    setEditing({ type: 'edit', id })
  }

  const close = () => {
    setEditing({ type: 'none' })
  }

  return { editing, setEditing, openAdd, openEdit, close, isPending, startTransition }
}
