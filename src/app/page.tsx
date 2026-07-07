export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { WeekCard } from '@/components/weeks/WeekCard'
import { SearchBar } from '@/components/weeks/SearchBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { NewWeekButton } from '@/components/layout/Sidebar/NewWeekButton'
import { isCurrentWeek } from '@/lib/utils'
import type { WeekWithCounts } from '@/types'
import styles from './page.module.scss'

type HomeProps = {
  searchParams: Promise<{ q?: string }>
}

export default function HomePage({ searchParams }: HomeProps) {
  return (
    <div className={styles.page}>
      <Suspense fallback={
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>All Weeks</h1>
        </div>
      }>
        <WeeksContent searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

const WeeksContent = async ({ searchParams }: { searchParams: Promise<{ q?: string }> }) => {
  const { q } = await searchParams

  const allWeeks = await prisma.week.findMany({
    orderBy: { weekStart: 'desc' },
    include: {
      _count: { select: { pullRequests: true, tickets: true, achievements: true, notes: true } },
      achievements: {
        select: { title: true, category: true },
        take: 1,
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  const currentWeek = allWeeks.find((weekItem: WeekWithCounts) => isCurrentWeek(weekItem.weekStart))

  const weeks: WeekWithCounts[] = q
    ? allWeeks.filter((week: WeekWithCounts) => {
        const query = q.toLowerCase()
        return (
          (week.summary ?? '').toLowerCase().includes(query) ||
          week.achievements.some((achievement: { title: string }) => achievement.title.toLowerCase().includes(query))
        )
      })
    : allWeeks

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>All Weeks</h1>
        <NewWeekButton currentWeekId={currentWeek?.id} />
      </div>

      <div className={styles.searchRow}>
        <Suspense>
          <SearchBar />
        </Suspense>
      </div>

      {weeks.length === 0 && q && (
        <EmptyState
          message={`No weeks matching "${q}"`}
          action={<Link href="/" className={styles.clearLink}>Clear search</Link>}
        />
      )}

      {weeks.length === 0 && !q && (
        <EmptyState message="No weeks logged yet. Start by creating this week." />
      )}

      {weeks.length > 0 && (
        <div className={styles.weekList}>
          {weeks.map((week) => (
            <WeekCard key={week.id} week={week} />
          ))}
        </div>
      )}
    </>
  )
}
