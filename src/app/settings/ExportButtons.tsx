'use client'

import { useState } from 'react'
import * as XLSX from 'xlsx'
import { getExportData } from '@/app/actions/export'
import { formatWeekRange, formatDate, stripMarkdown } from '@/lib/utils'
import styles from './page.module.scss'

type ExportFormat = 'xlsx' | 'json' | 'markdown'

type ExportData = Awaited<ReturnType<typeof getExportData>>

// ─── Formatters ──────────────────────────────────────────────────────────────

function toXLSX(data: ExportData): Blob {
  const wb = XLSX.utils.book_new()

  // Sheet 1 — Pull Requests
  const prRows = data.flatMap((week) =>
    week.pullRequests.map((pr) => ({
      Week: formatWeekRange(week.weekStart),
      Title: pr.title,
      Status: pr.status,
      Link: pr.link ?? '',
      Notes: stripMarkdown(pr.notes ?? ''),
      Created: formatDate(pr.createdAt),
    }))
  )
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(prRows), 'Pull Requests')

  // Sheet 2 — Tickets
  const ticketRows = data.flatMap((week) =>
    week.tickets.map((t) => ({
      Week: formatWeekRange(week.weekStart),
      Key: t.ticketKey,
      Title: t.title,
      URL: t.url,
      Notes: stripMarkdown(t.notes ?? ''),
      Created: formatDate(t.createdAt),
    }))
  )
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ticketRows), 'Tickets')

  // Sheet 3 — Achievements
  const achievementRows = data.flatMap((week) =>
    week.achievements.map((a) => ({
      Week: formatWeekRange(week.weekStart),
      Title: a.title,
      Category: a.category,
      Detail: stripMarkdown(a.detail ?? ''),
      Created: formatDate(a.createdAt),
    }))
  )
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(achievementRows), 'Achievements')

  // Sheet 4 — Notes
  const noteRows = data.flatMap((week) =>
    week.notes.map((n) => ({
      Week: formatWeekRange(week.weekStart),
      Date: formatDate(n.createdAt),
      Content: stripMarkdown(n.content),
    }))
  )
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(noteRows), 'Notes')

  // Sheet 5 — Weekly Summaries
  const summaryRows = data
    .filter((week) => week.summary)
    .map((week) => ({
      Week: formatWeekRange(week.weekStart),
      Summary: stripMarkdown(week.summary ?? ''),
    }))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Summaries')

  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}

function toJSON(data: ExportData): string {
  return JSON.stringify(data, (_, value) =>
    value instanceof Date ? value.toISOString() : value, 2)
}

function toMarkdown(data: ExportData): string {
  const lines: string[] = ['# Work Log Export', '']

  for (const week of data) {
    lines.push(`## ${formatWeekRange(week.weekStart)}`, '')

    if (week.summary) {
      lines.push('### Summary', '', week.summary, '')
    }

    if (week.pullRequests.length > 0) {
      lines.push('### Pull Requests', '')
      for (const pr of week.pullRequests) {
        const link = pr.link ? ` — [link](${pr.link})` : ''
        lines.push(`- **${pr.title}** \`${pr.status}\`${link}`)
        if (pr.notes) lines.push(`  > ${pr.notes}`)
      }
      lines.push('')
    }

    if (week.tickets.length > 0) {
      lines.push('### Tickets', '')
      for (const ticket of week.tickets) {
        lines.push(`- **${ticket.ticketKey}**: ${ticket.title} — [link](${ticket.url})`)
        if (ticket.notes) lines.push(`  > ${ticket.notes}`)
      }
      lines.push('')
    }

    if (week.achievements.length > 0) {
      lines.push('### Achievements', '')
      for (const achievement of week.achievements) {
        lines.push(`- **${achievement.title}** \`${achievement.category}\``)
        if (achievement.detail) lines.push(`  ${achievement.detail}`)
      }
      lines.push('')
    }

    if (week.notes.length > 0) {
      lines.push('### Notes', '')
      for (const note of week.notes) {
        lines.push(`*${formatDate(note.createdAt)}*`, '', note.content, '')
      }
    }

    lines.push('---', '')
  }

  return lines.join('\n')
}

// ─── Download helper ──────────────────────────────────────────────────────────

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ExportButtons() {
  const [loading, setLoading] = useState<ExportFormat | null>(null)

  async function handleExport(format: ExportFormat) {
    setLoading(format)
    try {
      const data = await getExportData()
      const date = new Date().toISOString().slice(0, 10)

      if (format === 'xlsx') {
        triggerDownload(toXLSX(data), `work-log-${date}.xlsx`)
      } else if (format === 'json') {
        triggerDownload(
          new Blob([toJSON(data)], { type: 'application/json' }),
          `work-log-${date}.json`,
        )
      } else {
        triggerDownload(
          new Blob([toMarkdown(data)], { type: 'text/markdown' }),
          `work-log-${date}.md`,
        )
      }
    } finally {
      setLoading(null)
    }
  }

  return (
    <>
      <div className={styles.settingRow}>
        <div className={styles.settingInfo}>
          <span className={styles.settingLabel}>Export as Spreadsheet</span>
          <span className={styles.settingDesc}>
            Download an Excel file with separate tabs for PRs, Tickets, Achievements, Notes, and Summaries.
          </span>
        </div>
        <button
          className={styles.exportButton}
          onClick={() => handleExport('xlsx')}
          disabled={loading !== null}
        >
          {loading === 'xlsx' ? 'Exporting…' : 'Export XLSX'}
        </button>
      </div>

      <div className={styles.settingRow}>
        <div className={styles.settingInfo}>
          <span className={styles.settingLabel}>Export as JSON</span>
          <span className={styles.settingDesc}>Download all your weeks and entries as a raw JSON file.</span>
        </div>
        <button
          className={styles.exportButton}
          onClick={() => handleExport('json')}
          disabled={loading !== null}
        >
          {loading === 'json' ? 'Exporting…' : 'Export JSON'}
        </button>
      </div>

      <div className={styles.settingRow}>
        <div className={styles.settingInfo}>
          <span className={styles.settingLabel}>Export as Markdown</span>
          <span className={styles.settingDesc}>Download a formatted Markdown document of all weeks.</span>
        </div>
        <button
          className={styles.exportButton}
          onClick={() => handleExport('markdown')}
          disabled={loading !== null}
        >
          {loading === 'markdown' ? 'Exporting…' : 'Export MD'}
        </button>
      </div>
    </>
  )
}
