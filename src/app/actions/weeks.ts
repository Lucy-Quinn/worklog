'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getWeekStart } from '@/lib/utils'
import type { ActionResult, WeekWithRelations } from '@/types'

export async function createWeek(weekStart: Date): Promise<ActionResult<WeekWithRelations>> {
  const normalised = getWeekStart(weekStart)

  try {
    const week = await prisma.week.create({
      data: { weekStart: normalised },
      include: { pullRequests: true, tickets: true, achievements: true, notes: true },
    })
    revalidatePath('/')
    return { success: true, data: week }
  } catch (e) {
    const isUniqueViolation =
      e instanceof Error && 'code' in e && (e as { code: string }).code === 'P2002'
    if (isUniqueViolation) {
      return { success: false, error: 'A week starting on that date already exists.' }
    }
    return { success: false, error: 'Failed to create week.' }
  }
}

export async function getOrCreateCurrentWeek(): Promise<ActionResult<WeekWithRelations>> {
  const weekStart = getWeekStart(new Date())

  try {
    const existing = await prisma.week.findUnique({
      where: { weekStart },
      include: { pullRequests: true, tickets: true, achievements: true, notes: true },
    })

    if (existing) return { success: true, data: existing }

    const created = await prisma.week.create({
      data: { weekStart },
      include: { pullRequests: true, tickets: true, achievements: true, notes: true },
    })
    revalidatePath('/')
    return { success: true, data: created }
  } catch {
    return { success: false, error: 'Failed to get or create the current week.' }
  }
}

export async function updateWeekSummary(
  weekId: string,
  summary: string,
): Promise<ActionResult> {
  try {
    await prisma.week.update({ where: { id: weekId }, data: { summary } })
    revalidatePath('/')
    revalidatePath(`/weeks/${weekId}`)
    return { success: true, data: undefined }
  } catch {
    return { success: false, error: 'Failed to save summary.' }
  }
}

export async function deleteWeek(weekId: string): Promise<ActionResult> {
  try {
    await prisma.week.delete({ where: { id: weekId } })
    revalidatePath('/')
    return { success: true, data: undefined }
  } catch {
    return { success: false, error: 'Failed to delete week.' }
  }
}

export async function polishSummary(weekId: string, currentContent: string): Promise<ActionResult<string>> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return { success: false, error: 'No Gemini API key configured.' }
  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemma-3-4b-it' })
    const result = await model.generateContent(
      `Rewrite the following weekly work summary to be clear, concise, and professional. Fix any spelling or grammar mistakes. Preserve all information and meaning. Return only the rewritten text — no explanations, no preamble.\n\n${currentContent}`,
    )
    const polished = result.response.text().trim()
    await prisma.week.update({ where: { id: weekId }, data: { summary: polished } })
    revalidatePath('/')
    revalidatePath(`/weeks/${weekId}`)
    return { success: true, data: polished }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return { success: false, error: `Failed to polish summary: ${msg}` }
  }
}
