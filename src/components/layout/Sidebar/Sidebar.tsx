import { Fragment } from 'react'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { getCurrentCycle, getCycleForDate } from '@/lib/reviewCycles'
import { formatWeekLabel, isCurrentWeek } from '@/lib/utils'
import { NavItem, WeekNavItem } from './NavItem'
import { NewWeekButton } from './NewWeekButton'
import { AddPastWeek } from './AddPastWeek'
import { ThemeToggle } from './ThemeToggle'
import styles from './Sidebar.module.scss'

export async function Sidebar() {
  const weeks = await prisma.week.findMany({
    orderBy: { weekStart: 'desc' },
    select: { id: true, weekStart: true },
    take: 20,
  })

  const currentWeek = weeks.find((w) => isCurrentWeek(w.weekStart))
  const currentCycleFrom = getCurrentCycle().from

  return (
    <aside className={styles.sidebar}>
      <div className={styles.top}>
        <Link href="/" className={styles.brand}>
          <span className={styles.brandIcon}>◆</span>
          <span className={styles.brandName}>Work Log</span>
        </Link>

        <div className={styles.primaryAction}>
          <NewWeekButton currentWeekId={currentWeek?.id} />
        </div>

        <nav className={styles.nav}>
          <NavItem href="/" label="All Weeks" icon="⊞" />
          <NavItem href="/calendar" label="Calendar" icon="▦" />
          <NavItem href="/achievements" label="Achievements" icon="◆" />
          <NavItem href="/initiatives" label="Initiatives" icon="◎" />
          <NavItem href="/review" label="Review Mode" icon="✦" />
        </nav>

        <AddPastWeek />
      </div>

      {weeks.length > 0 && (
        <div className={styles.weeksNav}>
          <span className={styles.weeksLabel}>Recent</span>
          <nav className={styles.weeksList}>
            {weeks.map((week, index) => {
              const cycle = getCycleForDate(week.weekStart)
              const previousWeek = weeks[index - 1]
              const startsCycleGroup = !previousWeek || getCycleForDate(previousWeek.weekStart).from !== cycle.from
              return (
                <Fragment key={week.id}>
                  {startsCycleGroup && (
                    <span className={styles.cycleLabel}>
                      {cycle.label}
                      {cycle.from === currentCycleFrom && <span className={styles.cycleCurrent}>Current</span>}
                    </span>
                  )}
                  <WeekNavItem
                    id={week.id}
                    label={formatWeekLabel(week.weekStart)}
                    isCurrent={isCurrentWeek(week.weekStart)}
                  />
                </Fragment>
              )
            })}
          </nav>
        </div>
      )}

      <div className={styles.bottom}>
        <NavItem href="/settings" label="Settings" icon="⚙" />
        <ThemeToggle />
      </div>
    </aside>
  )
}
