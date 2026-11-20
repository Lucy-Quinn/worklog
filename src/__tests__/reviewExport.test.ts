import { toReviewMarkdown } from '@/lib/reviewExport'
import type { ReviewExportData } from '@/app/actions/reviewExport'

const initiative = {
  id: 'init-1', title: 'Checkout revamp', description: 'Rebuild checkout.', status: 'COMPLETED',
  category: 'IMPACT', startedAt: new Date('2026-04-01T00:00:00Z'), completedAt: new Date('2026-08-01T00:00:00Z'),
  createdAt: new Date(), updatedAt: new Date(),
}

const base = {
  detail: null, weekId: 'w1', prId: null, prIds: [], isHighlight: false, companyValues: [],
  createdAt: new Date(), updatedAt: new Date(), week: { weekStart: new Date('2026-04-06T00:00:00Z') },
}

const data: ReviewExportData = {
  achievements: [
    { ...base, id: 'a1', title: 'Shipped v2', category: 'DELIVERY', initiativeId: 'init-1', initiative,
      isHighlight: true, companyValues: ['CARE'], detail: 'Cut load time.', prIds: ['p1'] },
    { ...base, id: 'a2', title: 'Mentored intern', category: 'LEADERSHIP', initiativeId: null, initiative: null },
  ],
  initiatives: [initiative, { ...initiative, id: 'init-2', title: 'Empty initiative' }],
  pullRequests: [{ id: 'p1', title: 'Checkout PR', link: 'https://example.com/pr/1' }],
}

describe('toReviewMarkdown', () => {
  const output = toReviewMarkdown(data, 'Apr 2026 - Sep 2026')

  it('has the four Leapsome sections in order', () => {
    const positions = ['## Care', '## Drive', '## Excellence', '## Impact'].map((heading) => output.indexOf(heading))
    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((first, second) => first - second))
  })

  it('puts achievements under the values they are tagged with', () => {
    const care = output.slice(output.indexOf('## Care'), output.indexOf('## Drive'))
    expect(care).toContain('- **Shipped v2** (Delivery | Highlight | Values: Care | Week of Apr 6)')
    expect(care).toContain('  Cut load time.')
    expect(care).toContain('  - Checkout PR (https://example.com/pr/1)')
    expect(output.slice(output.indexOf('## Drive'), output.indexOf('## Excellence'))).toContain('No examples tagged in this period.')
  })

  it('groups impact by initiative', () => {
    const impact = output.slice(output.indexOf('## Impact'))
    expect(impact).toContain('### Checkout revamp')
    expect(impact).toContain('- **Shipped v2**')
  })

  it('shows recognition and leadership items under recognition and feedback', () => {
    const recognition = output.slice(output.indexOf('### Recognition and feedback'))
    expect(recognition).toContain('- **Mentored intern**')
  })

  it('includes initiatives with no achievements in range', () => {
    expect(output).toContain('### Empty initiative')
    expect(output).toContain('No achievements logged in this period.')
  })

  it('handles an empty range', () => {
    expect(toReviewMarkdown({ achievements: [], pullRequests: [], initiatives: [] }, 'x')).toContain('No achievements found')
  })
})
