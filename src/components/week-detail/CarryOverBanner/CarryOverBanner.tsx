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
  const storageKey = `carryover_dismissed_${weekId}`

  const [isVisible, setIsVisible] = useState(false)
  // Only the PRs not previously dismissed — the user never sees the same PR twice
  const [visiblePrs, setVisiblePrs] = useState<typeof candidates.pullRequests>([])
  const [selectedPrIds, setSelectedPrIds] = useState<Set<string>>(new Set())
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dismissed: string[] = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    const newPrs = candidates.pullRequests.filter((pr) => !dismissed.includes(pr.id))
    if (newPrs.length > 0) {
      setVisiblePrs(newPrs)
      setSelectedPrIds(new Set(newPrs.map((pr) => pr.id)))
      setIsVisible(true)
    }
  }, [storageKey, candidates.pullRequests])

  if (!isVisible) return null

  // Adds the currently shown PR IDs to the permanent dismissed list.
  const markDismissed = () => {
    const prev: string[] = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    const next = [...new Set([...prev, ...visiblePrs.map((pr) => pr.id)])]
    localStorage.setItem(storageKey, JSON.stringify(next))
  }

  const dismiss = () => {
    markDismissed()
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
      markDismissed()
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

      {visiblePrs.length > 0 && (
        <div className={styles.group}>
          <div className={styles.groupLabel}>Pull Requests</div>
          {visiblePrs.map((pr) => (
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
