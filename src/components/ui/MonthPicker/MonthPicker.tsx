'use client'

import { useCallback, useRef, useState } from 'react'
import { useClickOutside } from '@/hooks/useClickOutside'
import styles from './MonthPicker.module.scss'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

type MonthPickerProps = {
  value: string // "YYYY-MM", empty = not set
  onChange: (value: string) => void
  min?: string
  max?: string
  placeholder?: string
  ariaLabel: string
}

const toValue = (year: number, monthIndex: number) => `${year}-${String(monthIndex + 1).padStart(2, '0')}`

const formatValue = (value: string) => {
  const [year, month] = value.split('-').map(Number)
  return year && month ? `${MONTH_NAMES[month - 1]} ${year}` : ''
}

export function MonthPicker({ value, onChange, min, max, placeholder = 'Select month', ariaLabel }: MonthPickerProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [viewYear, setViewYear] = useState(new Date().getFullYear())

  useClickOutside(rootRef, isOpen, useCallback(() => setIsOpen(false), []))

  const isDisabled = (month: string) => (!!min && month < min) || (!!max && month > max)

  const open = () => {
    const selectedYear = Number(value.split('-')[0])
    setViewYear(selectedYear || new Date().getFullYear())
    setIsOpen(true)
  }

  const choose = (month: string) => {
    onChange(month)
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  const now = new Date()
  const thisMonth = toValue(now.getFullYear(), now.getMonth())

  return (
    <div
      ref={rootRef}
      className={styles.root}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          event.stopPropagation()
          setIsOpen(false)
          triggerRef.current?.focus()
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.trigger} ${isOpen ? styles.triggerOpen : ''}`}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
      >
        <span className={value ? styles.value : styles.placeholder}>{formatValue(value) || placeholder}</span>
        <svg className={styles.icon} width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="2" y="3" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {isOpen && (
        <div className={styles.popup} role="dialog" aria-label={`Choose ${ariaLabel.toLowerCase()}`}>
          <div className={styles.yearRow}>
            <button type="button" className={styles.yearButton} aria-label="Previous year" onClick={() => setViewYear(viewYear - 1)}>
              ‹
            </button>
            <span className={styles.year}>{viewYear}</span>
            <button type="button" className={styles.yearButton} aria-label="Next year" onClick={() => setViewYear(viewYear + 1)}>
              ›
            </button>
          </div>

          <div className={styles.grid}>
            {MONTHS.map((label, monthIndex) => {
              const month = toValue(viewYear, monthIndex)
              const isSelected = month === value
              return (
                <button
                  key={label}
                  type="button"
                  className={`${styles.month} ${isSelected ? styles.monthSelected : ''} ${month === thisMonth ? styles.monthCurrent : ''}`}
                  disabled={isDisabled(month)}
                  aria-pressed={isSelected}
                  onClick={() => choose(month)}
                >
                  {label}
                </button>
              )
            })}
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.footerButton} onClick={() => choose('')}>Clear</button>
            <button type="button" className={styles.footerButton} disabled={isDisabled(thisMonth)} onClick={() => choose(thisMonth)}>
              This month
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
