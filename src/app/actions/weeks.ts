'use server'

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
  } catch (error) {
    const isUniqueViolation =
      error instanceof Error && 'code' in error && (error as { code: string }).code === 'P2002'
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

