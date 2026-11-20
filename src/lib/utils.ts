// Returns the Monday of the week containing `date`, normalized to UTC midnight.
// Uses UTC methods throughout to avoid timezone drift.
export function getWeekStart(date: Date): Date {
  const dateCopy = new Date(date)
  const diff = (dateCopy.getUTCDay() + 6) % 7 // days since Monday (Sun=0 → 6, Mon=1 → 0)
  dateCopy.setUTCDate(dateCopy.getUTCDate() - diff)
  dateCopy.setUTCHours(0, 0, 0, 0)
  return dateCopy
}

// Returns the Friday of the same week as `weekStart`.
export function getWeekEnd(weekStart: Date): Date {
  const dateCopy = new Date(weekStart)
  dateCopy.setUTCDate(dateCopy.getUTCDate() + 4)
  return dateCopy
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// "Mar 31 – Apr 4, 2026"
export function formatWeekRange(weekStart: Date): string {
  const end = getWeekEnd(weekStart)
  const startMonth = MONTHS[weekStart.getUTCMonth()]
  const endMonth = MONTHS[end.getUTCMonth()]
  const year = end.getUTCFullYear()
  const startDay = weekStart.getUTCDate()
  const endDay = end.getUTCDate()

  if (startMonth === endMonth) {
    return `${startMonth} ${startDay} – ${endDay}, ${year}`
  }
  return `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${year}`
}

// "Week of Mar 31"
export function formatWeekLabel(weekStart: Date): string {
  const month = MONTHS[weekStart.getUTCMonth()]
  const day = weekStart.getUTCDate()
  return `${month} ${day}`
}

// "Apr 7, 2026"
export function formatDate(date: Date): string {
  const month = MONTHS[date.getUTCMonth()]
  const day = date.getUTCDate()
  const year = date.getUTCFullYear()
  return `${month} ${day}, ${year}`
}

// "Apr 7 at 2:34 pm" — displayed in Europe/Madrid (Barcelona) time
export function formatDateTime(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date)

  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  return `${get('month')} ${get('day')} at ${get('hour')}:${get('minute')} ${get('dayPeriod').toLowerCase()}`
}

export function isCurrentWeek(weekStart: Date): boolean {
  const current = getWeekStart(new Date())
  return (
    weekStart.getUTCFullYear() === current.getUTCFullYear() &&
    weekStart.getUTCMonth() === current.getUTCMonth() &&
    weekStart.getUTCDate() === current.getUTCDate()
  )
}

// Truncates a string to `maxLength` chars, appending "…" if trimmed.
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength).trimEnd() + '…'
}

// Strips basic markdown syntax for plain-text previews.
export function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1') // bold
    .replace(/\*(.*?)\*/g, '$1')      // italic
    .replace(/^[-*] /gm, '')          // bullet lists
    .replace(/^\d+\. /gm, '')         // numbered lists
    .trim()
}

// ─── Month range filtering ("YYYY-MM" strings, empty = unbounded) ────────────

const toMonthString = (date: Date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`

// True when `isoDate` falls inside the inclusive month range.
export function isInMonthRange(isoDate: string, from: string, to: string): boolean {
  const month = toMonthString(new Date(isoDate))
  if (from && month < from) return false
  if (to && month > to) return false
  return true
}

// True when [startIso, endIso | open-ended] overlaps the inclusive month range.
export function overlapsMonthRange(startIso: string, endIso: string | null, from: string, to: string): boolean {
  if (to && toMonthString(new Date(startIso)) > to) return false
  if (from && endIso && toMonthString(new Date(endIso)) < from) return false
  return true
}

// Converts an inclusive "YYYY-MM" range to dates. Empty bounds are open-ended.
export function monthRangeToDates(from: string, to: string): { start: Date; end: Date } {
  const [fromYear = 0, fromMonth = 1] = from.split('-').map(Number)
  const [toYear = 0, toMonth = 1] = to.split('-').map(Number)
  return {
    start: from ? new Date(Date.UTC(fromYear, fromMonth - 1, 1)) : new Date(0),
    end: to ? new Date(Date.UTC(toYear, toMonth, 1) - 1) : new Date(Date.UTC(9999, 11, 31)),
  }
}

// True when both dates are set and `end` is earlier than `start`.
export function isEndBeforeStart(start: Date | string | null | undefined, end: Date | string | null | undefined): boolean {
  if (!start || !end) return false
  return new Date(end).getTime() < new Date(start).getTime()
}
