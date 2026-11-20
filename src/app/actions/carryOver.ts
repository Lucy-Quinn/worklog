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

// A carried-over PR keeps its title and link, so that pair tells us it is already in the week.
const prKey = (pr: { title: string; link: string | null }) => `${pr.title}\n${pr.link ?? ''}`

export const getCarryOverCandidates = async (weekId: string): Promise<CarryOverCandidates | null> => {
  const week = await prisma.week.findUnique({
    where: { id: weekId },
    select: { weekStart: true, pullRequests: { select: { title: true, link: true } } },
  })
  if (!week) return null

  const alreadyInWeek = new Set(week.pullRequests.map(prKey))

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

  if (!previousWeek) return null

  const pullRequests = previousWeek.pullRequests.filter((pr) => !alreadyInWeek.has(prKey(pr)))
  if (pullRequests.length === 0) return null

  return {
    fromWeekId: previousWeek.id,
    fromWeekStart: previousWeek.weekStart.toISOString(),
    pullRequests: pullRequests.map((pr) => ({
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

    const [sourcePRs, existingPRs] = await Promise.all([
      prisma.pullRequest.findMany({ where: { id: { in: prIds }, weekId: fromWeekId } }),
      prisma.pullRequest.findMany({ where: { weekId: toWeekId }, select: { title: true, link: true } }),
    ])
    // Skipping PRs already in the week makes a repeated carry over harmless.
    const alreadyInWeek = new Set(existingPRs.map(prKey))
    const toCopy = sourcePRs.filter((pr) => !alreadyInWeek.has(prKey(pr)))

    await prisma.pullRequest.createMany({
      data: toCopy.map((pr) => ({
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
