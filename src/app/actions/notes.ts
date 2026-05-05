'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'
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

export async function polishNote(id: string, weekId: string): Promise<ActionResult<Note>> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return { success: false, error: 'No Gemini API key configured.' }

  try {
    const note = await prisma.note.findUnique({ where: { id } })
    if (!note) return { success: false, error: 'Note not found.' }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemma-3-4b-it' })
    const result = await model.generateContent(
      `Rewrite the following work note to be clear, concise, and professional. Fix any spelling or grammar mistakes. Preserve all information and meaning. Return only the rewritten text — no explanations, no preamble.\n\n${note.content}`
    )
    const polished = result.response.text().trim()

    const updated = await prisma.note.update({ where: { id }, data: { content: polished } })
    revalidate(weekId)
    return { success: true, data: updated }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return { success: false, error: `Failed to polish note: ${msg}` }
  }
}
