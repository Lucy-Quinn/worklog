export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { formatWeekRange } from '@/lib/utils'
import { WeekHeader } from '@/components/week-detail/WeekHeader'
import { AICard } from '@/components/week-detail/AICard'
import { WeeklySummary } from '@/components/week-detail/WeeklySummary'
import { CarryOverBanner } from '@/components/week-detail/CarryOverBanner/CarryOverBanner'
import { PRSection } from '@/components/sections/PRSection'
import { TicketSection } from '@/components/sections/TicketSection'
import { AchievementSection } from '@/components/sections/AchievementSection'
import { NotesSection } from '@/components/sections/NotesSection'
import { getCarryOverCandidates } from '@/app/actions/carryOver'
import type { Achievement } from '@/types'
import styles from './page.module.scss'

type WeekPageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: WeekPageProps): Promise<Metadata> {
  const { id } = await params
  const week = await prisma.week.findUnique({ where: { id }, select: { weekStart: true } })
  if (!week) return { title: 'Week not found' }
  return { title: formatWeekRange(week.weekStart) }
}

export default async function WeekPage({ params }: WeekPageProps) {
  const { id } = await params

  const [week, initiatives, allPullRequests, carryOverCandidates] = await Promise.all([
    prisma.week.findUnique({
      where: { id },
      include: {
        pullRequests: { orderBy: { createdAt: 'asc' } },
        tickets: { orderBy: { createdAt: 'asc' } },
        achievements: { orderBy: { createdAt: 'asc' } },
        notes: { orderBy: { createdAt: 'asc' } },
      },
    }),
    prisma.initiative.findMany({ orderBy: [{ status: 'asc' }, { startedAt: 'desc' }] }),
    prisma.pullRequest.findMany({
      include: { week: { select: { weekStart: true } } },
      orderBy: [{ week: { weekStart: 'desc' } }, { createdAt: 'desc' }],
    }),
    getCarryOverCandidates(id),
  ])

  if (!week) notFound()

  return (
    <div className={styles.page}>
      <WeekHeader
          weekStart={week.weekStart}
          weekId={week.id}
          prCount={week.pullRequests.length}
          ticketCount={week.tickets.length}
          achievementCount={week.achievements.length}
          noteCount={week.notes.length}
        />

      <div className={styles.layout}>
        <div className={styles.main}>
          {carryOverCandidates && (
            <CarryOverBanner weekId={week.id} candidates={carryOverCandidates} />
          )}

          <AICard
            weekId={week.id}
            conciseSummary={week.aiConciseSummary}
            reviewSummary={week.aiReviewSummary}
          />

          <WeeklySummary weekId={week.id} initialSummary={week.summary} createdAt={week.createdAt} updatedAt={week.updatedAt} />

          <AchievementSection weekId={week.id} items={week.achievements as Achievement[]} initiatives={initiatives} allPullRequests={allPullRequests} />

          <PRSection weekId={week.id} items={week.pullRequests} tickets={week.tickets} />

          <TicketSection weekId={week.id} items={week.tickets} pullRequests={week.pullRequests} />

          <NotesSection weekId={week.id} items={week.notes} />
        </div>
      </div>
    </div>
  )
}
