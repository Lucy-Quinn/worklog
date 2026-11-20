'use server'

import { prisma } from '@/lib/prisma'

// Read-only: only findMany queries. Never writes to the database.
export async function getReviewExportData(from: Date, to: Date) {
  const achievements = await prisma.achievement.findMany({
    where: { week: { weekStart: { gte: from, lt: to } } },
    include: {
      week: { select: { weekStart: true } },
      initiative: true,
    },
    orderBy: [{ week: { weekStart: 'asc' } }, { createdAt: 'asc' }],
  })

  // Initiatives running at any point in the range, even without achievements in it.
  const initiatives = await prisma.initiative.findMany({
    where: {
      startedAt: { lt: to },
      OR: [{ completedAt: null }, { completedAt: { gte: from } }],
    },
    orderBy: { startedAt: 'asc' },
  })

  const prIds = [...new Set(achievements.flatMap((achievement) =>
    [...(achievement.prIds ?? []), ...(achievement.prId ? [achievement.prId] : [])],
  ))]
  const pullRequests = prIds.length > 0
    ? await prisma.pullRequest.findMany({
        where: { id: { in: prIds } },
        select: { id: true, title: true, link: true },
      })
    : []

  return { achievements, pullRequests, initiatives }
}

export type ReviewExportData = Awaited<ReturnType<typeof getReviewExportData>>
