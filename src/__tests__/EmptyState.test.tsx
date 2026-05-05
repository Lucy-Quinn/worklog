import { render, screen } from '@testing-library/react'
import { EmptyState } from '@/components/ui/EmptyState'

describe('EmptyState', () => {
  it('renders the message', () => {
    render(<EmptyState message="Nothing to show here." />)
    expect(screen.getByText('Nothing to show here.')).toBeInTheDocument()
  })

  it('renders an action when provided', () => {
    render(<EmptyState message="Empty" action={<button>Do something</button>} />)
    expect(screen.getByRole('button', { name: 'Do something' })).toBeInTheDocument()
  })

  it('renders no action when not provided', () => {
    const { container } = render(<EmptyState message="Empty" />)
    // Should not have any button in the empty state
    expect(container.querySelector('button')).toBeNull()
  })
})
