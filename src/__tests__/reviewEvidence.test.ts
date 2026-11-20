import { sortEvidence, toEvidenceText, toImpactText } from '@/lib/reviewEvidence'
import { formatWeekRange } from '@/lib/utils'

const weekLabel = formatWeekRange(new Date('2026-10-19T00:00:00Z'))

const item = (overrides: Partial<Parameters<typeof toEvidenceText>[0][number]> = {}) => ({
  title: 'Shipped employee page',
  detail: null,
  isHighlight: false,
  initiative: null,
  week: { weekStart: new Date('2026-10-19T00:00:00Z') },
  ...overrides,
})

describe('toEvidenceText', () => {
  it('lists title with initiative and week, marking highlights', () => {
    const text = toEvidenceText([item({ isHighlight: true, initiative: { title: 'Booker Portal' } })])
    expect(text).toBe(`- ★ Shipped employee page (Booker Portal, ${weekLabel})`)
  })

  it('can leave the initiative out', () => {
    const text = toEvidenceText([item({ initiative: { title: 'Booker Portal' } })], { showInitiative: false })
    expect(text).toBe(`- Shipped employee page (${weekLabel})`)
  })

  it('indents plain-text detail under the item', () => {
    const text = toEvidenceText([item({ detail: 'Did **this**\n\nand that' })])
    expect(text).toBe(`- Shipped employee page (${weekLabel})\n  Did this\n  and that`)
  })
})

describe('sortEvidence', () => {
  it('puts highlights first, then oldest to newest', () => {
    const sorted = sortEvidence([
      item({ title: 'Later', week: { weekStart: new Date('2026-11-02T00:00:00Z') } }),
      item({ title: 'Earlier' }),
      item({ title: 'Highlight', isHighlight: true, week: { weekStart: new Date('2026-11-09T00:00:00Z') } }),
    ])
    expect(sorted.map((entry) => entry.title)).toEqual(['Highlight', 'Earlier', 'Later'])
  })
})

describe('toImpactText', () => {
  it('writes projects then recognition, skipping empty sections', () => {
    const text = toImpactText(
      [{ title: 'Booker Portal', items: [item({ initiative: { title: 'Booker Portal' } })] }],
      [item({ title: 'Praise from Ariel' })],
    )
    expect(text).toBe(
      `Projects\n\nBooker Portal\n- Shipped employee page (${weekLabel})\n\nRecognition and feedback\n- Praise from Ariel (${weekLabel})`,
    )
    expect(toImpactText([], [])).toBe('')
  })
})
