'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { formatWeekRange } from '@/lib/utils'
import type { AchievementCategory } from '@/types'
import styles from './page.module.scss'

type AchievementRow = {
  id: string
  title: string
  detail: string | null
  category: string
  weekId: string
  weekStart: string
  initiativeId: string | null
  initiativeTitle: string | null
  isHighlight: boolean
  companyValues: string[]
}

type Props = { achievements: AchievementRow[] }

const LEGEND: { value: AchievementCategory; label: string; description: string }[] = [
  { value: 'IMPACT',        label: 'Impact',       description: 'Outcomes that moved the needle — features shipped, metrics improved, decisions made.' },
  { value: 'DELIVERY',      label: 'Delivery',     description: 'Solid execution. PRs merged, projects completed, tasks shipped reliably.' },
  { value: 'QUALITY',       label: 'Quality',      description: 'Raising the bar on code, testing, performance, or standards.' },
  { value: 'COLLABORATION', label: 'Collaboration', description: 'Working across teams, unblocking others, communication, feedback.' },
  { value: 'INITIATIVE',    label: 'Growth',       description: 'Acting beyond your scope. Self-directed work, proactiveness, learning.' },
  { value: 'RECOGNITION',   label: 'Recognition',  description: 'Formal acknowledgement — promotions, awards, positive performance feedback.' },
  { value: 'LEADERSHIP',    label: 'Leadership',   description: 'Operating above your level — driving decisions, mentoring, owning outcomes end-to-end.' },
]

const CATEGORIES: { value: AchievementCategory | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'IMPACT', label: 'Impact' },
  { value: 'DELIVERY', label: 'Delivery' },
  { value: 'QUALITY', label: 'Quality' },
  { value: 'COLLABORATION', label: 'Collaboration' },
  { value: 'INITIATIVE', label: 'Growth' },
  { value: 'RECOGNITION', label: 'Recognition' },
  { value: 'LEADERSHIP',  label: 'Leadership' },
]

const COMPANY_VALUES: { value: string; label: string }[] = [
  { value: '', label: 'All values' },
  { value: 'CARE', label: 'Care' },
  { value: 'DRIVE', label: 'Drive' },
  { value: 'EXCELLENCE', label: 'Excellence' },
]

const VALUE_LABEL_MAP: Record<string, string> = { CARE: 'Care', DRIVE: 'Drive', EXCELLENCE: 'Excellence' }

export function AchievementsList({ achievements }: Props) {
  const [category, setCategory] = useState<AchievementCategory | 'ALL'>('ALL')
  const [initiativeId, setInitiativeId] = useState('')
  const [companyValue, setCompanyValue] = useState('')
  const [highlightsOnly, setHighlightsOnly] = useState(false)

  const initiatives = Array.from(
    new Map(
      achievements
        .filter((a) => a.initiativeId && a.initiativeTitle)
        .map((a) => [a.initiativeId!, { id: a.initiativeId!, title: a.initiativeTitle! }])
    ).values()
  )

  const filtered = achievements
    .filter((a) => category === 'ALL' || a.category === category)
    .filter((a) => !initiativeId || a.initiativeId === initiativeId)
    .filter((a) => !companyValue || (a.companyValues ?? []).includes(companyValue))
    .filter((a) => !highlightsOnly || a.isHighlight)

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>
          Achievements
          {filtered.length > 0 && (
            <span className={styles.count}>{filtered.length}</span>
          )}
        </h1>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.filters}>
            <div className={styles.chips}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className={`${styles.chip} ${category === c.value ? styles.chipActive : ''}`}
                  onClick={() => setCategory(c.value)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            {initiatives.length > 0 && (
              <select
                className={styles.initiativeSelect}
                value={initiativeId}
                onChange={(e) => setInitiativeId(e.target.value)}
              >
                <option value="">All initiatives</option>
                {initiatives.map((i) => (
                  <option key={i.id} value={i.id}>{i.title}</option>
                ))}
              </select>
            )}
          </div>

          <div className={styles.subFilters}>
            {COMPANY_VALUES.map((v) => (
              <button
                key={v.value}
                type="button"
                className={`${styles.chip} ${companyValue === v.value ? styles.chipActive : ''}`}
                onClick={() => setCompanyValue(v.value)}
              >
                {v.label}
              </button>
            ))}
            <button
              type="button"
              className={`${styles.highlightChip} ${highlightsOnly ? styles.highlightChipActive : ''}`}
              onClick={() => setHighlightsOnly(!highlightsOnly)}
            >
              ★ Highlights
            </button>
          </div>

          {filtered.length === 0 && (
            <EmptyState message="No achievements match these filters." />
          )}

          <div className={styles.list}>
            {filtered.map((a) => (
              <Link key={a.id} href={`/weeks/${a.weekId}#achievement-${a.id}`} className={styles.row}>
                <div className={styles.rowMain}>
                  <div className={styles.rowHeader}>
                    {a.isHighlight && <span className={styles.rowStar}>★</span>}
                    <Badge type="category" value={a.category as AchievementCategory} />
                    <span className={styles.rowTitle}>{a.title}</span>
                    {(a.companyValues ?? []).map((v) => (
                      <span key={v} className={styles.rowValueTag}>{VALUE_LABEL_MAP[v] ?? v}</span>
                    ))}
                  </div>
                  {a.detail && (
                    <MarkdownContent content={a.detail} className={styles.rowDetail} />
                  )}
                </div>
                <div className={styles.rowMeta}>
                  {a.initiativeTitle && (
                    <span className={styles.initiativeTag}>◎ {a.initiativeTitle}</span>
                  )}
                  <span className={styles.weekTag}>{formatWeekRange(new Date(a.weekStart))}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <aside className={styles.legend}>
          <h3 className={styles.legendTitle}>Category guide</h3>
          <div className={styles.legendList}>
            {LEGEND.map((item) => (
              <div key={item.value} className={styles.legendItem}>
                <Badge type="category" value={item.value} />
                <p className={styles.legendDescription}>{item.description}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}
