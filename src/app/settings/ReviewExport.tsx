'use client'

import { useState } from 'react'
import { getReviewExportData } from '@/app/actions/reviewExport'
import { toReviewMarkdown } from '@/lib/reviewExport'
import { getLastCompletedCycle, getReviewCycles } from '@/lib/reviewCycles'
import { MonthPicker } from '@/components/ui/MonthPicker'
import { Select } from '@/components/ui/Select'
import styles from './page.module.scss'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Parses "YYYY-MM" into a UTC month start.
const parseMonth = (value: string) => {
  const [year = 0, month = 1] = value.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, 1))
}

const labelFor = (value: string) => {
  const date = parseMonth(value)
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

export function ReviewExport() {
  const initial = getLastCompletedCycle()
  const cycles = getReviewCycles()
  const [from, setFrom] = useState(initial.from)
  const [to, setTo] = useState(initial.to)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const invalid = !from || !to || from > to

  const generate = async (): Promise<string | null> => {
    setLoading(true)
    setError('')
    try {
      const end = parseMonth(to)
      const exclusiveEnd = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 1))
      const data = await getReviewExportData(parseMonth(from), exclusiveEnd)
      const range = from === to ? labelFor(from) : `${labelFor(from)} - ${labelFor(to)}`
      const markdown = toReviewMarkdown(data, range)
      setText(markdown)
      return markdown
    } catch {
      setError('Could not load data for this range.')
      return null
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    const markdown = (await generate()) ?? ''
    if (!markdown) return
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setError('Copy was blocked by the browser. Select the preview text and copy it manually.')
    }
  }

  const handleDownload = async () => {
    const markdown = await generate()
    if (!markdown) return
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `work-log-review-${from}-to-${to}.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className={styles.reviewExport}>
      <div className={styles.settingInfo}>
        <span className={styles.settingLabel}>Review export (for Glean)</span>
        <span className={styles.settingDesc}>
          Achievements for a date range in the same four sections as Leapsome (Care, Drive, Excellence, Impact), as plain text you can paste straight in.
        </span>
      </div>
      <div className={styles.rangeRow}>
        <div className={styles.rangeField}>
          <span className={styles.settingDesc}>Review cycle</span>
          <Select
            variant="compact"
            ariaLabel="Review cycle"
            value={cycles.find((cycle) => cycle.from === from && cycle.to === to)?.from ?? ''}
            placeholder="Custom range"
            options={cycles.map((cycle) => ({ value: cycle.from, label: cycle.label }))}
            onChange={(cycleFrom) => {
              const cycle = cycles.find((item) => item.from === cycleFrom)
              if (cycle) {
                setFrom(cycle.from)
                setTo(cycle.to)
              }
            }}
          />
        </div>
        <div className={styles.rangeField}>
          <span className={styles.settingDesc}>From</span>
          <MonthPicker ariaLabel="From month" value={from} max={to || undefined} onChange={setFrom} />
        </div>
        <div className={styles.rangeField}>
          <span className={styles.settingDesc}>To (inclusive)</span>
          <MonthPicker ariaLabel="To month" value={to} min={from || undefined} onChange={setTo} />
        </div>
        <button className={styles.exportButton} onClick={handleCopy} disabled={loading || invalid}>
          {copied ? 'Copied!' : loading ? 'Loading…' : 'Copy for Glean'}
        </button>
        <button className={styles.exportButton} onClick={handleDownload} disabled={loading || invalid}>
          Download .md
        </button>
        <button className={styles.exportButton} onClick={generate} disabled={loading || invalid}>
          Preview
        </button>
      </div>
      {from && to && from > to && (
        <span className={styles.settingDesc}>The start month must be before the end month.</span>
      )}
      {error && <span className={styles.settingDesc}>{error}</span>}
      {text && <textarea className={styles.preview} value={text} readOnly rows={16} />}
    </div>
  )
}
