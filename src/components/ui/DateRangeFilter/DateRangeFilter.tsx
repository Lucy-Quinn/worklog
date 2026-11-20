'use client'

import { MonthPicker } from '@/components/ui/MonthPicker'
import { getReviewCycles } from '@/lib/reviewCycles'
import styles from './DateRangeFilter.module.scss'

type DateRangeFilterProps = {
  from: string
  to: string
  onChange: (range: { from: string; to: string }) => void
}

export function DateRangeFilter({ from, to, onChange }: DateRangeFilterProps) {
  const presets = [
    ...getReviewCycles().map((cycle, index) => ({
      label: index === 0 ? `${cycle.label} (current)` : cycle.label,
      range: { from: cycle.from, to: cycle.to },
    })),
    { label: 'All time', range: { from: '', to: '' } },
  ]

  return (
    <div className={styles.wrapper}>
      <div className={styles.inputs}>
        <div className={styles.field}>
          <span className={styles.label}>From</span>
          <MonthPicker
            ariaLabel="From month"
            value={from}
            max={to || undefined}
            onChange={(next) => {
              // Pushing "from" past "to" drags "to" along so the range stays valid.
              onChange({ from: next, to: next && to && next > to ? next : to })
            }}
          />
        </div>
        <div className={styles.field}>
          <span className={styles.label}>To</span>
          <MonthPicker
            ariaLabel="To month"
            value={to}
            min={from || undefined}
            onChange={(next) => onChange({ from: next && from && next < from ? next : from, to: next })}
          />
        </div>
      </div>
      <div className={styles.presets}>
        {presets.map((preset) => {
          const isActive = preset.range.from === from && preset.range.to === to
          return (
            <button
              key={preset.label}
              type="button"
              className={`${styles.chip} ${isActive ? styles.chipActive : ''}`}
              onClick={() => onChange(preset.range)}
            >
              {preset.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
