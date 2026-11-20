import { getCurrentCycle, getCycleForDate, getLastCompletedCycle, getReviewCycles } from '@/lib/reviewCycles'

describe('review cycles', () => {
  it('uses Oct-Mar as the current cycle in November', () => {
    expect(getCurrentCycle(new Date('2026-11-20T12:00:00Z'))).toEqual({
      label: 'Oct 2026 - Mar 2027',
      from: '2026-10',
      to: '2027-03',
    })
  })

  it('stays on the same cycle in the months after the year changes', () => {
    expect(getCurrentCycle(new Date('2027-02-10T12:00:00Z')).from).toBe('2026-10')
  })

  it('moves to Apr-Sep on the first of April', () => {
    expect(getCurrentCycle(new Date('2027-04-01T00:00:00Z'))).toEqual({
      label: 'Apr - Sep 2027',
      from: '2027-04',
      to: '2027-09',
    })
  })

  it('treats Apr-Sep 2026 as the cycle under review in November', () => {
    expect(getLastCompletedCycle(new Date('2026-11-20T12:00:00Z'))).toEqual({
      label: 'Apr - Sep 2026',
      from: '2026-04',
      to: '2026-09',
    })
  })

  it('lists cycles newest first', () => {
    const froms = getReviewCycles(4, new Date('2026-11-20T12:00:00Z')).map((cycle) => cycle.from)
    expect(froms).toEqual(['2026-10', '2026-04', '2025-10', '2025-04'])
  })

  it('finds the cycle for any date, including a January week in the Oct-Mar cycle', () => {
    expect(getCycleForDate(new Date('2027-01-11T00:00:00Z')).label).toBe('Oct 2026 - Mar 2027')
    expect(getCycleForDate(new Date('2026-09-28T00:00:00Z')).label).toBe('Apr - Sep 2026')
    expect(getCycleForDate(new Date('2026-10-05T00:00:00Z')).label).toBe('Oct 2026 - Mar 2027')
  })
})
