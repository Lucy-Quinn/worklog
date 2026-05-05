import {
  getWeekStart,
  getWeekEnd,
  formatWeekRange,
  formatWeekLabel,
  isCurrentWeek,
  truncate,
  stripMarkdown,
} from '@/lib/utils'

describe('getWeekStart', () => {
  it('returns Monday for a Monday input', () => {
    const monday = new Date('2026-04-06T00:00:00.000Z') // Mon Apr 6
    expect(getWeekStart(monday).toISOString()).toBe('2026-04-06T00:00:00.000Z')
  })

  it('returns the preceding Monday for a Wednesday', () => {
    const wednesday = new Date('2026-04-08T12:00:00.000Z') // Wed Apr 8
    expect(getWeekStart(wednesday).toISOString()).toBe('2026-04-06T00:00:00.000Z')
  })

  it('returns the preceding Monday for a Sunday', () => {
    const sunday = new Date('2026-04-12T08:00:00.000Z') // Sun Apr 12
    expect(getWeekStart(sunday).toISOString()).toBe('2026-04-06T00:00:00.000Z')
  })

  it('normalises to UTC midnight', () => {
    const d = new Date('2026-04-07T15:30:00.000Z')
    const result = getWeekStart(d)
    expect(result.getUTCHours()).toBe(0)
    expect(result.getUTCMinutes()).toBe(0)
    expect(result.getUTCSeconds()).toBe(0)
    expect(result.getUTCMilliseconds()).toBe(0)
  })

  it('does not mutate the input date', () => {
    const d = new Date('2026-04-08T10:00:00.000Z')
    const original = d.toISOString()
    getWeekStart(d)
    expect(d.toISOString()).toBe(original)
  })
})

describe('getWeekEnd', () => {
  it('returns the Friday of the same week', () => {
    const monday = new Date('2026-04-06T00:00:00.000Z')
    const friday = getWeekEnd(monday)
    expect(friday.getUTCDay()).toBe(5) // 5 = Friday
    expect(friday.toISOString()).toBe('2026-04-10T00:00:00.000Z')
  })
})

describe('formatWeekRange', () => {
  it('formats a single-month range correctly', () => {
    const monday = new Date('2026-03-23T00:00:00.000Z')
    expect(formatWeekRange(monday)).toBe('Mar 23 – 27, 2026')
  })

  it('formats a cross-month range correctly', () => {
    const monday = new Date('2026-03-30T00:00:00.000Z')
    expect(formatWeekRange(monday)).toBe('Mar 30 – Apr 3, 2026')
  })
})

describe('formatWeekLabel', () => {
  it('returns "Month Day" format', () => {
    const monday = new Date('2026-04-06T00:00:00.000Z')
    expect(formatWeekLabel(monday)).toBe('Apr 6')
  })
})

describe('isCurrentWeek', () => {
  it('returns true for the current week start', () => {
    const current = getWeekStart(new Date())
    expect(isCurrentWeek(current)).toBe(true)
  })

  it('returns false for a past week', () => {
    const past = new Date('2025-01-06T00:00:00.000Z')
    expect(isCurrentWeek(past)).toBe(false)
  })
})

describe('truncate', () => {
  it('returns the string unchanged if within limit', () => {
    expect(truncate('hello', 10)).toBe('hello')
  })

  it('truncates and appends ellipsis if over limit', () => {
    const result = truncate('hello world', 5)
    expect(result).toMatch(/^hello/)
    expect(result.endsWith('…')).toBe(true)
  })

  it('does not add ellipsis if exactly at limit', () => {
    expect(truncate('hello', 5)).toBe('hello')
  })
})

describe('stripMarkdown', () => {
  it('removes bold markers', () => {
    expect(stripMarkdown('**bold** text')).toBe('bold text')
  })

  it('removes bullet list markers', () => {
    expect(stripMarkdown('- item one\n- item two')).toBe('item one\nitem two')
  })

  it('removes numbered list markers', () => {
    expect(stripMarkdown('1. first\n2. second')).toBe('first\nsecond')
  })

  it('returns plain text unchanged', () => {
    expect(stripMarkdown('just plain text')).toBe('just plain text')
  })
})
