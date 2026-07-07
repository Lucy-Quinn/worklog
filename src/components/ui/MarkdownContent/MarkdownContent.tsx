import styles from './MarkdownContent.module.scss'

type MarkdownContentProps = {
  content: string
  className?: string
}

type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'bullet-list'; items: string[] }
  | { type: 'numbered-list'; items: string[] }

// Parse markdown text into a list of blocks.
function parseBlocks(text: string): Block[] {
  const lines = text.split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i] ?? ''

    if (line.match(/^[-*] /)) {
      const items: string[] = []
      while (i < lines.length && (lines[i] ?? '').match(/^[-*] /)) {
        items.push((lines[i] ?? '').replace(/^[-*] /, ''))
        i++
      }
      blocks.push({ type: 'bullet-list', items })
    } else if (line.match(/^\d+\. /)) {
      const items: string[] = []
      while (i < lines.length && (lines[i] ?? '').match(/^\d+\. /)) {
        items.push((lines[i] ?? '').replace(/^\d+\. /, ''))
        i++
      }
      blocks.push({ type: 'numbered-list', items })
    } else if (line.trim() === '') {
      i++
    } else {
      // Accumulate non-list lines into a paragraph
      const paragraphLines: string[] = []
      while (
        i < lines.length &&
        (lines[i] ?? '').trim() !== '' &&
        !(lines[i] ?? '').match(/^[-*] /) &&
        !(lines[i] ?? '').match(/^\d+\. /)
      ) {
        paragraphLines.push(lines[i] ?? '')
        i++
      }
      blocks.push({ type: 'paragraph', text: paragraphLines.join('\n') })
    }
  }

  return blocks
}

// Render inline formatting: **bold** and [text](url)
function renderInline(text: string): React.ReactNode[] {
  const pattern = /(\[([^\]]+)\]\(([^)]+)\)|\*\*[^*]+\*\*)/g
  const nodes: React.ReactNode[] = []
  let last = 0
  let key = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    const full = match[0]!
    if (full.startsWith('[')) {
      nodes.push(
        <a key={key++} href={match[3]} target="_blank" rel="noopener noreferrer" className={styles.link} onClick={(event) => event.stopPropagation()}>
          {match[2]}
        </a>
      )
    } else {
      nodes.push(<strong key={key++}>{full.slice(2, -2)}</strong>)
    }
    last = match.index + full.length
  }

  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  if (!content.trim()) return null

  const blocks = parseBlocks(content)

  return (
    <div className={`${styles.content} ${className ?? ''}`}>
      {blocks.map((block, idx) => {
        if (block.type === 'bullet-list') {
          return (
            <ul key={idx} className={styles.ul}>
              {block.items.map((item, j) => (
                <li key={j}>{renderInline(item)}</li>
              ))}
            </ul>
          )
        }
        if (block.type === 'numbered-list') {
          return (
            <ol key={idx} className={styles.ol}>
              {block.items.map((item, j) => (
                <li key={j}>{renderInline(item)}</li>
              ))}
            </ol>
          )
        }
        return (
          <p key={idx} className={styles.p}>
            {renderInline(block.text)}
          </p>
        )
      })}
    </div>
  )
}
