'use client'

import { useState, useEffect } from 'react'
import { carryOverItems } from '@/app/actions/carryOver'
import { formatWeekRange } from '@/lib/utils'
import type { CarryOverCandidates } from '@/app/actions/carryOver'
import styles from './CarryOverBanner.module.scss'

const PR_STATUS_LABELS: Record<string, string> = {
  OPENED: 'Opened',
  REVIEWED: 'In review',
}

type CarryOverBannerProps = {
  weekId: string
  candidates: CarryOverCandidates
}

export const CarryOverBanner = ({ weekId, candidates }: CarryOverBannerProps) => {
  const storageKey = `carryover_done_${weekId}`

  const [isVisible, setIsVisible] = useState(false)
  const [selectedPrIds, setSelectedPrIds] = useState<Set<string>>(
    () => new Set(candidates.pullRequests.map((pr) => pr.id))
  )
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!localStorage.getItem(storageKey)) {
      setIsVisible(true)
    }
  }, [storageKey])

  if (!isVisible) return null

  const dismiss = () => {
    localStorage.setItem(storageKey, '1')
    setIsVisible(false)
  }

  const togglePr = (id: string) => {
    setSelectedPrIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleCarryOver = async () => {
    if (selectedPrIds.size === 0) return
    setIsPending(true)
    setError(null)
    const result = await carryOverItems(weekId, [...selectedPrIds], candidates.fromWeekId)
    setIsPending(false)
    if (result.success) {
      localStorage.setItem(storageKey, '1')
      setIsVisible(false)
    } else {
      setError(result.error)
    }
  }

  const noneSelected = selectedPrIds.size === 0
  const fromWeekLabel = formatWeekRange(new Date(candidates.fromWeekStart))

  return (
    <div className={styles.banner}>
      <div className={styles.title}>Open items from {fromWeekLabel}</div>

      {candidates.pullRequests.length > 0 && (
        <div className={styles.group}>
          <div className={styles.groupLabel}>Pull Requests</div>
          {candidates.pullRequests.map((pr) => (
            <label key={pr.id} className={styles.item}>
              <input
                type="checkbox"
                checked={selectedPrIds.has(pr.id)}
                onChange={() => togglePr(pr.id)}
                className={styles.checkbox}
              />
              <span className={styles.itemTitle}>{pr.title}</span>
              <span className={styles.itemStatus}>
                {PR_STATUS_LABELS[pr.status ?? ''] ?? pr.status}
              </span>
            </label>
          ))}
        </div>
      )}

{error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <button
          className={styles.carryOverBtn}
          onClick={handleCarryOver}
          disabled={isPending || noneSelected}
        >
          {isPending ? 'Carrying over…' : 'Carry over selected'}
        </button>
        <button className={styles.dismissBtn} onClick={dismiss} disabled={isPending}>
          Dismiss
        </button>
      </div>
    </div>
  )
}
