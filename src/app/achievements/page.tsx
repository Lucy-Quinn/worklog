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

  const serialized = achievements.map((achievement) => ({
    id: achievement.id,
    title: achievement.title,
    detail: achievement.detail,
    category: achievement.category,
    weekId: achievement.week.id,
    weekStart: achievement.week.weekStart.toISOString(),
    initiativeId: achievement.initiativeId,
    initiativeTitle: achievement.initiative?.title ?? null,
    isHighlight: achievement.isHighlight ?? false,
    companyValues: achievement.companyValues ?? [],
  }))

  return <AchievementsList achievements={serialized} />
}
