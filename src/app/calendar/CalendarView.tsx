'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createWeek } from '@/app/actions/weeks'
import styles from './page.module.scss'

type WeekEntry = {
  id: string
  weekStart: string // ISO string
  counts: { pullRequests: number; tickets: number; achievements: number; notes: number }
}

type Props = {
  weeks: WeekEntry[]
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function buildWeekMap(weeks: WeekEntry[]): Map<string, WeekEntry> {
  const map = new Map<string, WeekEntry>()
  for (const week of weeks) {
    map.set(week.weekStart.slice(0, 10), week)
  }
  return map
}

function getMonday(date: Date): Date {
  const d = new Date(date)
  const diff = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function buildGrid(year: number, month: number): Date[][] {
  const firstOfMonth = new Date(year, month, 1)
  const startMonday = getMonday(firstOfMonth)
  const rows: Date[][] = []
  const cursor = new Date(startMonday)
  for (let row = 0; row < 6; row++) {
    const week: Date[] = []
    for (let col = 0; col < 7; col++) {
      week.push(new Date(cursor))
      cursor.setDate(cursor.getDate() + 1)
    }
    rows.push(week)
    if (cursor.getMonth() !== month && row >= 3) break
  }
  return rows
}

function isToday(date: Date): boolean {
  const today = new Date()
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  )
}

function buildSummary(counts: WeekEntry['counts']): string {
  const parts: string[] = []
  if (counts.pullRequests > 0) parts.push(`${counts.pullRequests} PR${counts.pullRequests !== 1 ? 's' : ''}`)
  if (counts.tickets > 0) parts.push(`${counts.tickets} ticket${counts.tickets !== 1 ? 's' : ''}`)
  if (counts.achievements > 0) parts.push(`${counts.achievements} achievement${counts.achievements !== 1 ? 's' : ''}`)
  if (counts.notes > 0) parts.push(`${counts.notes} note${counts.notes !== 1 ? 's' : ''}`)
  return parts.length > 0 ? parts.join(' · ') : 'No updates yet'
}

function buildTooltip(monday: Date, entry: WeekEntry | undefined): string {
  const friday = new Date(monday)
  friday.setDate(friday.getDate() + 4)
  const range = `${MONTHS_SHORT[monday.getMonth()]} ${monday.getDate()}–${friday.getDate()}`
  if (!entry) return `${range} · Click + to log this week`
  return `${range} · ${buildSummary(entry.counts)}`
}

export function CalendarView({ weeks }: Props) {
  const router = useRouter()
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [pendingKey, setPendingKey] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  const weekMap = buildWeekMap(weeks)
  const grid = buildGrid(year, month)

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear((prev) => prev - 1) }
    else setMonth((prev) => prev - 1)
  }

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear((prev) => prev + 1) }
    else setMonth((prev) => prev + 1)
  }

  const handleAddWeek = (monday: Date, mondayKey: string) => {
    setPendingKey(mondayKey)
    startTransition(async () => {
      const result = await createWeek(monday)
      setPendingKey(null)
      if (result.success) router.push(`/weeks/${result.data.id}`)
    })
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Calendar</h1>
      </div>

      <div className={styles.calendarCard}>
        <div className={styles.nav}>
          <button className={styles.navBtn} onClick={prevMonth} aria-label="Previous month">←</button>
          <span className={styles.monthLabel}>{MONTHS[month]} {year}</span>
          <button className={styles.navBtn} onClick={nextMonth} aria-label="Next month">→</button>
        </div>

        <div className={styles.dayHeaders}>
          {DAYS.map((d) => (
            <div key={d} className={styles.dayHeader}>{d}</div>
          ))}
        </div>

        <div className={styles.grid}>
          {grid.map((week, rowIdx) => {
            const monday = week[0]!
            const mondayKey = toISODate(monday)
            const entry = weekMap.get(mondayKey)
            const isCurrentWeek = toISODate(getMonday(today)) === mondayKey
            const isFuture = monday > getMonday(today)
            const isCreating = pendingKey === mondayKey

            return (
              <div
                key={rowIdx}
                className={`${styles.weekRow} ${entry ? styles.weekRowLogged : styles.weekRowUnlogged} ${isCurrentWeek ? styles.weekRowCurrent : ''}`}
                onClick={entry ? () => router.push(`/weeks/${entry.id}`) : undefined}
                role={entry ? 'button' : undefined}
                tabIndex={entry ? 0 : undefined}
                onKeyDown={entry ? (event) => { if (event.key === 'Enter') router.push(`/weeks/${entry.id}`) } : undefined}
                title={buildTooltip(monday, entry)}
              >
                {week.map((day, colIdx) => {
                  const inMonth = day.getMonth() === month
                  return (
                    <div
                      key={colIdx}
                      className={`${styles.cell}${!inMonth ? ` ${styles.cellOutside}` : ''}${isToday(day) ? ` ${styles.cellToday}` : ''}`}
                    >
                      <span className={styles.dayNum}>{day.getDate()}</span>
                    </div>
                  )
                })}

                {/* Logged: summary + open arrow */}
                {entry && (
                  <div className={styles.weekMeta}>
                    <span className={styles.metaSummary}>{buildSummary(entry.counts)}</span>
                    <span className={styles.weekArrow} aria-hidden="true">→</span>
                  </div>
                )}

                {/* Unlogged past/current weeks: "+ Log this week" button, visible on hover */}
                {!entry && !isFuture && (
                  <div className={styles.weekMeta}>
                    <button
                      className={styles.addWeekBtn}
                      onClick={(event) => { event.stopPropagation(); handleAddWeek(monday, mondayKey) }}
                      disabled={isCreating || pendingKey !== null}
                      aria-label="Log this week"
                    >
                      {isCreating ? 'Adding…' : '+ Log this week'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.legendDotCurrent} /> Current week
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDotLogged} /> Logged week
          </span>
        </div>
      </div>
    </div>
  )
}
