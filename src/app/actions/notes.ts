'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import type { ActionResult, Note } from '@/types'

function revalidate(weekId: string) {
  revalidatePath('/')
  revalidatePath(`/weeks/${weekId}`)
}

export async function createNote(weekId: string, content: string): Promise<ActionResult<Note>> {
  try {
    const note = await prisma.note.create({ data: { content, weekId } })
    revalidate(weekId)
    return { success: true, data: note }
  } catch {
    return { success: false, error: 'Failed to create note.' }
  }
}

export async function updateNote(
  id: string,
  weekId: string,
  content: string,
): Promise<ActionResult<Note>> {
  try {
    const note = await prisma.note.update({ where: { id }, data: { content } })
    revalidate(weekId)
    return { success: true, data: note }
  } catch {
    return { success: false, error: 'Failed to update note.' }
  }
}

export async function deleteNote(id: string, weekId: string): Promise<ActionResult> {
  try {
    await prisma.note.delete({ where: { id } })
    revalidate(weekId)
    return { success: true, data: undefined }
  } catch {
    return { success: false, error: 'Failed to delete note.' }
  }
}

