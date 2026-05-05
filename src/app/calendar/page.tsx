export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { CalendarView } from './CalendarView'

export const metadata: Metadata = { title: 'Calendar' }

export default async function CalendarPage() {
  const weeks = await prisma.week.findMany({
    orderBy: { weekStart: 'asc' },
    select: {
      id: true,
      weekStart: true,
      _count: {
        select: { pullRequests: true, tickets: true, achievements: true, notes: true },
      },
    },
  })

  // Serialize for the client — dates become ISO strings
  const serialized = weeks.map((w) => ({
    id: w.id,
    weekStart: w.weekStart.toISOString(),
    counts: w._count,
  }))

  return <CalendarView weeks={serialized} />
}
