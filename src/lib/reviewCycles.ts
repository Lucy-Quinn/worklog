// Performance periods run Apr-Sep and Oct-Mar (set by People & Culture).
// Change the start months here if that ever changes.
const CYCLE_START_MONTHS = [4, 10]
const CYCLE_LENGTH_MONTHS = 6

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export type ReviewCycle = {
  label: string
  from: string // "YYYY-MM", inclusive
  to: string // "YYYY-MM", inclusive
}

const monthIndex = (year: number, month: number) => year * 12 + (month - 1)

const toMonthString = (index: number) =>
  `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`

const toMonthLabel = (index: number) => MONTH_NAMES[index % 12]

const buildCycle = (startIndex: number): ReviewCycle => {
  const endIndex = startIndex + CYCLE_LENGTH_MONTHS - 1
  const sameYear = Math.floor(startIndex / 12) === Math.floor(endIndex / 12)
  const startLabel = sameYear
    ? toMonthLabel(startIndex)
    : `${toMonthLabel(startIndex)} ${Math.floor(startIndex / 12)}`
  return {
    label: `${startLabel} - ${toMonthLabel(endIndex)} ${Math.floor(endIndex / 12)}`,
    from: toMonthString(startIndex),
    to: toMonthString(endIndex),
  }
}

// Review cycles up to and including the current one, newest first.
export function getReviewCycles(count = 4, now = new Date()): ReviewCycle[] {
  const nowIndex = monthIndex(now.getUTCFullYear(), now.getUTCMonth() + 1)
  const startIndexes: number[] = []
  for (let year = now.getUTCFullYear() - Math.ceil(count / CYCLE_START_MONTHS.length) - 1; year <= now.getUTCFullYear(); year++) {
    for (const month of CYCLE_START_MONTHS) startIndexes.push(monthIndex(year, month))
  }
  return startIndexes
    .filter((startIndex) => startIndex <= nowIndex)
    .sort((first, second) => second - first)
    .slice(0, count)
    .map(buildCycle)
}

// The cycle a given date falls in, for any date (not just recent ones).
export function getCycleForDate(date: Date): ReviewCycle {
  const year = date.getUTCFullYear()
  const dateIndex = monthIndex(year, date.getUTCMonth() + 1)
  const startIndexes = [year - 1, year].flatMap((startYear) =>
    CYCLE_START_MONTHS.map((month) => monthIndex(startYear, month)),
  )
  return buildCycle(Math.max(...startIndexes.filter((startIndex) => startIndex <= dateIndex)))
}

// getReviewCycles always returns at least the current and previous cycle for count >= 2.
export const getCurrentCycle = (now = new Date()): ReviewCycle => getReviewCycles(1, now)[0] as ReviewCycle

// The most recent cycle that has already ended (the one under review).
export const getLastCompletedCycle = (now = new Date()): ReviewCycle => getReviewCycles(2, now)[1] as ReviewCycle
