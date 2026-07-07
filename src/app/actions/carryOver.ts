'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import type { ActionResult } from '@/types'

export type CarryOverCandidate = {
  id: string
  title: string
  status?: string
  link?: string | null
}

export type CarryOverCandidates = {
  fromWeekId: string
  fromWeekStart: string
  pullRequests: CarryOverCandidate[]
}

export const getCarryOverCandidates = async (weekId: string): Promise<CarryOverCandidates | null> => {
  const week = await prisma.week.findUnique({ where: { id: weekId }, select: { weekStart: true } })
  if (!week) return null

  const previousWeek = await prisma.week.findFirst({
    where: { weekStart: { lt: week.weekStart } },
    orderBy: { weekStart: 'desc' },
    include: {
      pullRequests: {
        where: { status: { in: ['OPENED', 'REVIEWED'] } },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!previousWeek || previousWeek.pullRequests.length === 0) return null

  return {
    fromWeekId: previousWeek.id,
    fromWeekStart: previousWeek.weekStart.toISOString(),
    pullRequests: previousWeek.pullRequests.map((pr) => ({
      id: pr.id,
      title: pr.title,
      status: pr.status,
      link: pr.link,
    })),
  }
}

// Copies open PRs into the new week. The originals stay in the previous week.
export const carryOverItems = async (
  toWeekId: string,
  prIds: string[],
  fromWeekId: string,
): Promise<ActionResult> => {
  try {
    if (prIds.length === 0) return { success: true, data: undefined }

    const sourcePRs = await prisma.pullRequest.findMany({
      where: { id: { in: prIds }, weekId: fromWeekId },
    })

    await prisma.pullRequest.createMany({
      data: sourcePRs.map((pr) => ({
        weekId: toWeekId,
        title: pr.title,
        link: pr.link,
        status: pr.status,
        notes: pr.notes,
        ticketId: null,
      })),
    })

    revalidatePath(`/weeks/${toWeekId}`)
    return { success: true, data: undefined }
  } catch (error) {
    console.error('[carryOverItems]', error)
    return { success: false, error: 'Failed to carry over PRs.' }
  }
}
