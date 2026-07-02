import Link from 'next/link'
import { prisma } from '@/lib/prisma'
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
            {weeks.map((week) => (
              <WeekNavItem
                key={week.id}
                id={week.id}
                label={formatWeekLabel(week.weekStart)}
                isCurrent={isCurrentWeek(week.weekStart)}
              />
            ))}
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
