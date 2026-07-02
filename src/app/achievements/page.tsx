export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { AchievementsList } from './AchievementsList'

export const metadata: Metadata = { title: 'Achievements' }

export default async function AchievementsPage() {
  const achievements = await prisma.achievement.findMany({
    orderBy: { week: { weekStart: 'desc' } },
    include: {
      week: { select: { id: true, weekStart: true } },
      initiative: { select: { id: true, title: true } },
    },
  })

  const serialized = achievements.map((a) => ({
    id: a.id,
    title: a.title,
    detail: a.detail,
    category: a.category,
    weekId: a.week.id,
    weekStart: a.week.weekStart.toISOString(),
    initiativeId: a.initiativeId,
    initiativeTitle: a.initiative?.title ?? null,
    isHighlight: a.isHighlight ?? false,
    companyValues: a.companyValues ?? [],
  }))

  return <AchievementsList achievements={serialized} />
}
