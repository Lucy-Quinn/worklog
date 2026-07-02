export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { InitiativeDetail } from './InitiativeDetail'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const init = await prisma.initiative.findUnique({ where: { id }, select: { title: true } })
  if (!init) return { title: 'Initiative not found' }
  return { title: init.title }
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
  for (const a of initiative.achievements) {
    const key = a.week.weekStart.toISOString()
    if (!byWeek.has(key)) {
      byWeek.set(key, { weekId: a.week.id, weekStart: a.week.weekStart, items: [] })
    }
    byWeek.get(key)!.items.push(a)
  }
  const groupedWeeks = Array.from(byWeek.values()).sort(
    (a, b) => b.weekStart.getTime() - a.weekStart.getTime(),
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
      weekGroups={groupedWeeks.map((g) => ({
        weekId: g.weekId,
        weekStart: g.weekStart.toISOString(),
        achievements: g.items.map((a) => ({
          id: a.id,
          title: a.title,
          detail: a.detail,
          category: a.category,
        })),
      }))}
    />
  )
}
