import { render, screen } from '@testing-library/react'
import { MarkdownContent } from '@/components/ui/MarkdownContent'

describe('MarkdownContent', () => {
  it('renders plain text as a paragraph', () => {
    render(<MarkdownContent content="Hello world" />)
    expect(screen.getByText('Hello world')).toBeInTheDocument()
  })

  it('renders bold text', () => {
    render(<MarkdownContent content="This is **bold** text" />)
    const strong = document.querySelector('strong')
    expect(strong).toBeInTheDocument()
    expect(strong?.textContent).toBe('bold')
  })

  it('renders a bullet list', () => {
    render(<MarkdownContent content={'- First\n- Second\n- Third'} />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('First')
    expect(items[2]).toHaveTextContent('Third')
  })

  it('renders a numbered list', () => {
    render(<MarkdownContent content={'1. One\n2. Two'} />)
    const list = document.querySelector('ol')
    expect(list).toBeInTheDocument()
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
  })

  it('returns null for empty content', () => {
    const { container } = render(<MarkdownContent content="   " />)
    expect(container.firstChild).toBeNull()
  })

  it('renders bold inside a list item', () => {
    render(<MarkdownContent content={'- **important** item'} />)
    const strong = document.querySelector('strong')
    expect(strong?.textContent).toBe('important')
  })
})
