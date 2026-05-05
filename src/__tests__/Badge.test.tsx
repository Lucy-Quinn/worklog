import { render, screen } from '@testing-library/react'
import { Badge } from '@/components/ui/Badge'
import type { PRStatus, AchievementCategory } from '@/types'

describe('Badge — pr-status', () => {
  const statuses: PRStatus[] = ['OPENED', 'MERGED', 'REVIEWED']
  const labels = ['Opened', 'Merged', 'Reviewed']

  statuses.forEach((status, i) => {
    it(`renders "${labels[i]}" for status ${status}`, () => {
      render(<Badge type="pr-status" value={status} />)
      expect(screen.getByText(labels[i]!)).toBeInTheDocument()
    })
  })
})

describe('Badge — category', () => {
  const categories: AchievementCategory[] = [
    'IMPACT',
    'COLLABORATION',
    'INITIATIVE',
    'DELIVERY',
    'QUALITY',
  ]
  const labels = ['Impact', 'Collaboration', 'Initiative', 'Delivery', 'Quality']

  categories.forEach((category, i) => {
    it(`renders "${labels[i]}" for category ${category}`, () => {
      render(<Badge type="category" value={category} />)
      expect(screen.getByText(labels[i]!)).toBeInTheDocument()
    })
  })
})

describe('Badge — generic', () => {
  it('renders the provided value as text', () => {
    render(<Badge type="generic" value="custom label" />)
    expect(screen.getByText('custom label')).toBeInTheDocument()
  })
})
