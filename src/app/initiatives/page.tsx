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
      _count: { select: { achievements: true } },
    },
  })

  const serialized = initiatives.map((i) => ({
    id: i.id,
    title: i.title,
    description: i.description,
    status: i.status,
    startedAt: i.startedAt.toISOString(),
    completedAt: i.completedAt?.toISOString() ?? null,
    achievementCount: i._count.achievements,
  }))

  return <InitiativesList initiatives={serialized} />
}
