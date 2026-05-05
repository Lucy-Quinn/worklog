'use server'

import { prisma } from '@/lib/prisma'

export async function getExportData() {
  const weeks = await prisma.week.findMany({
    orderBy: { weekStart: 'desc' },
    include: {
      pullRequests: { orderBy: { createdAt: 'asc' } },
      tickets: { orderBy: { createdAt: 'asc' } },
      achievements: { orderBy: { createdAt: 'asc' } },
      notes: { orderBy: { createdAt: 'asc' } },
    },
  })
  return weeks
}
