export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { InitiativesList } from './InitiativesList'

export const metadata: Metadata = { title: 'Initiatives' }

export default async function InitiativesPage() {
  const initiatives = await prisma.initiative.findMany({
    orderBy: [{ status: 'asc' }, { startedAt: 'desc' }],
    include: {
      achievements: { select: { week: { select: { weekStart: true } } } },
    },
  })

  const serialized = initiatives.map((initiative) => ({
    id: initiative.id,
    title: initiative.title,
    description: initiative.description,
    status: initiative.status,
    startedAt: initiative.startedAt.toISOString(),
    completedAt: initiative.completedAt?.toISOString() ?? null,
    category: initiative.category,
    achievementWeeks: initiative.achievements.map((achievement) => achievement.week.weekStart.toISOString()),
  }))

  return <InitiativesList initiatives={serialized} />
}
