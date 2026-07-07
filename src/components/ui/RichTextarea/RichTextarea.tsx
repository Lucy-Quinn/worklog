'use client'

import { useRef } from 'react'
import styles from './RichTextarea.module.scss'

type RichTextareaProps = {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  'aria-label'?: string
  autoFocus?: boolean
}

type WrapAction = {
  before: string
  after: string
  // If the selection is already wrapped, unwrap it
  detect: (text: string) => boolean
}

const BOLD: WrapAction = {
  before: '**',
  after: '**',
  detect: (text) => text.startsWith('**') && text.endsWith('**'),
}

export function RichTextarea({
  id,
  value,
  onChange,
  placeholder,
  rows = 4,
  'aria-label': ariaLabel,
  autoFocus = false,
}: RichTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null)

  const applyWrap = (action: WrapAction) => {
    const el = ref.current
    if (!el) return
    const { selectionStart: start, selectionEnd: end } = el
    const selected = value.slice(start, end)

    let newValue: string
    let newStart: number
    let newEnd: number

    if (action.detect(selected)) {
      // Unwrap
      const inner = selected.slice(action.before.length, selected.length - action.after.length)
      newValue = value.slice(0, start) + inner + value.slice(end)
      newStart = start
      newEnd = start + inner.length
    } else {
      // Wrap
      const wrapped = action.before + selected + action.after
      newValue = value.slice(0, start) + wrapped + value.slice(end)
      newStart = start + action.before.length
      newEnd = newStart + selected.length
    }

    onChange(newValue)
    // Restore selection after React re-renders
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(newStart, newEnd)
    })
  }

  const applyList = (prefix: string) => {
    const el = ref.current
    if (!el) return
    const { selectionStart: start, selectionEnd: end } = el

    // Expand selection to cover full lines
    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    const lineEnd = value.indexOf('\n', end)
    const blockEnd = lineEnd === -1 ? value.length : lineEnd
    const block = value.slice(lineStart, blockEnd)

    const lines = block.split('\n')
    // Detect if all lines already have this prefix → toggle off
    const allPrefixed = lines.every((line) => line.startsWith(prefix) || line.trim() === '')

    let counter = 1
    const processed = lines.map((line) => {
      if (allPrefixed) {
        // Remove prefix (handle both "- " and "1. ")
        return line.replace(/^(\d+\. |[-*] )/, '')
      }
      // Remove any existing list prefix first, then add new one
      const stripped = line.replace(/^(\d+\. |[-*] )/, '')
      if (prefix === '1. ') {
        return `${counter++}. ${stripped}`
      }
      return `${prefix}${stripped}`
    })

    const newBlock = processed.join('\n')
    const newValue = value.slice(0, lineStart) + newBlock + value.slice(blockEnd)
    onChange(newValue)

    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(lineStart, lineStart + newBlock.length)
    })
  }

  const applyLink = () => {
    const el = ref.current
    if (!el) return
    const { selectionStart: start, selectionEnd: end } = el
    const selected = value.slice(start, end)
    const url = window.prompt('URL:')
    if (!url) return
    const label = selected || 'link'
    const inserted = `[${label}](${url})`
    const newValue = value.slice(0, start) + inserted + value.slice(end)
    onChange(newValue)
    requestAnimationFrame(() => {
      el.focus()
      if (!selected) {
        // Select the "link" placeholder so the user can type their label
        el.setSelectionRange(start + 1, start + 5)
      } else {
        el.setSelectionRange(start + inserted.length, start + inserted.length)
      }
    })
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Bold: Cmd/Ctrl + B
    if ((event.metaKey || event.ctrlKey) && event.key === 'b') {
      event.preventDefault()
      applyWrap(BOLD)
    }
    // Link: Cmd/Ctrl + K
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault()
      applyLink()
    }
    // Continue list on Enter
    if (event.key === 'Enter') {
      const el = ref.current
      if (!el) return
      const pos = el.selectionStart
      const lineStart = value.lastIndexOf('\n', pos - 1) + 1
      const currentLine = value.slice(lineStart, pos)
      const bulletMatch = currentLine.match(/^([-*] )/)
      const numberedMatch = currentLine.match(/^(\d+)\. /)

      if (bulletMatch) {
        const prefix = bulletMatch[1] ?? '- '
        // If the line is just the prefix, end the list
        if (currentLine.trim() === prefix.trim()) {
          event.preventDefault()
          const newValue = value.slice(0, lineStart) + '\n' + value.slice(pos)
          onChange(newValue)
          requestAnimationFrame(() => { el.setSelectionRange(lineStart + 1, lineStart + 1) })
        } else {
          event.preventDefault()
          const insert = '\n' + prefix
          const newValue = value.slice(0, pos) + insert + value.slice(pos)
          onChange(newValue)
          requestAnimationFrame(() => { el.setSelectionRange(pos + insert.length, pos + insert.length) })
        }
      } else if (numberedMatch) {
        const num = parseInt(numberedMatch[1] ?? '1', 10)
        if (currentLine.trim() === `${num}.`) {
          event.preventDefault()
          const newValue = value.slice(0, lineStart) + '\n' + value.slice(pos)
          onChange(newValue)
          requestAnimationFrame(() => { el.setSelectionRange(lineStart + 1, lineStart + 1) })
        } else {
          event.preventDefault()
          const insert = `\n${num + 1}. `
          const newValue = value.slice(0, pos) + insert + value.slice(pos)
          onChange(newValue)
          requestAnimationFrame(() => { el.setSelectionRange(pos + insert.length, pos + insert.length) })
        }
      }
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar} role="toolbar" aria-label="Formatting">
        <button
          type="button"
          className={styles.toolButton}
          onClick={() => applyWrap(BOLD)}
          title="Bold (⌘B)"
          aria-label="Bold"
        >
          <strong>B</strong>
        </button>
        <div className={styles.divider} />
        <button
          type="button"
          className={styles.toolButton}
          onClick={() => applyList('- ')}
          title="Bullet list"
          aria-label="Bullet list"
        >
          <span className={styles.listIcon}>•≡</span>
        </button>
        <button
          type="button"
          className={styles.toolButton}
          onClick={() => applyList('1. ')}
          title="Numbered list"
          aria-label="Numbered list"
        >
          <span className={styles.listIcon}>1≡</span>
        </button>
        <div className={styles.divider} />
        <button
          type="button"
          className={styles.toolButton}
          onClick={applyLink}
          title="Link (⌘K)"
          aria-label="Insert link"
        >
          <span className={styles.listIcon}>⌘K</span>
        </button>
      </div>
      <textarea
        ref={ref}
        id={id}
        className={styles.textarea}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        aria-label={ariaLabel}
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus={autoFocus}
      />
    </div>
  )
}
