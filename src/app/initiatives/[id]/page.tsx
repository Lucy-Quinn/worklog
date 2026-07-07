export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { InitiativeDetail } from './InitiativeDetail'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const found = await prisma.initiative.findUnique({ where: { id }, select: { title: true } })
  if (!found) return { title: 'Initiative not found' }
  return { title: found.title }
}

export default async function InitiativePage({ params }: Props) {
  const { id } = await params

  const initiative = await prisma.initiative.findUnique({
    where: { id },
    include: {
      achievements: {
        include: { week: { select: { id: true, weekStart: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!initiative) notFound()

  // Group achievements by week
  const byWeek = new Map<string, { weekId: string; weekStart: Date; items: typeof initiative.achievements }>()
  for (const achievement of initiative.achievements) {
    const key = achievement.week.weekStart.toISOString()
    if (!byWeek.has(key)) {
      byWeek.set(key, { weekId: achievement.week.id, weekStart: achievement.week.weekStart, items: [] })
    }
    byWeek.get(key)!.items.push(achievement)
  }
  const groupedWeeks = Array.from(byWeek.values()).sort(
    (groupA, groupB) => groupB.weekStart.getTime() - groupA.weekStart.getTime(),
  )

  return (
    <InitiativeDetail
      initiative={{
        id: initiative.id,
        title: initiative.title,
        description: initiative.description,
        status: initiative.status,
        category: initiative.category,
        startedAt: initiative.startedAt.toISOString(),
        completedAt: initiative.completedAt?.toISOString() ?? null,
      }}
      weekGroups={groupedWeeks.map((weekGroup) => ({
        weekId: weekGroup.weekId,
        weekStart: weekGroup.weekStart.toISOString(),
        achievements: weekGroup.items.map((achievement) => ({
          id: achievement.id,
          title: achievement.title,
          detail: achievement.detail,
          category: achievement.category,
        })),
      }))}
    />
  )
}
