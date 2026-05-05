'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/Button'
import { createAchievement, updateAchievement } from '@/app/actions/achievements'
import type { Achievement, AchievementCategory } from '@/types'
import styles from '../forms.module.scss'

type AchievementFormProps = {
  weekId: string
  initial?: Achievement
  onSuccess: () => void
  onCancel: () => void
}

const CATEGORIES: { value: AchievementCategory; label: string; titlePlaceholder: string; detailPlaceholder: string }[] = [
  {
    value: 'IMPACT',
    label: 'Impact',
    titlePlaceholder: 'e.g. Resolved critical bug affecting 12% of users',
    detailPlaceholder: 'What was the measurable effect? Who or what was affected, and how did you fix it?',
  },
  {
    value: 'DELIVERY',
    label: 'Delivery',
    titlePlaceholder: 'e.g. Shipped the dashboard feature 2 days ahead of schedule',
    detailPlaceholder: 'What did you deliver? How did you manage scope or tradeoffs to get there?',
  },
  {
    value: 'QUALITY',
    label: 'Quality',
    titlePlaceholder: 'e.g. Improved dashboard load time by 40% via memoization',
    detailPlaceholder: 'What specifically improved? How did you measure it, and what technique did you use?',
  },
  {
    value: 'COLLABORATION',
    label: 'Collaboration',
    titlePlaceholder: 'e.g. Pair programmed with new hire on the auth flow',
    detailPlaceholder: 'Who did you work with, and what was the outcome for them or the team?',
  },
  {
    value: 'INITIATIVE',
    label: 'Initiative',
    titlePlaceholder: 'e.g. Proactively flagged a missing rate-limit before launch',
    detailPlaceholder: 'What did you notice or act on that wasn\'t in the plan? What was the result?',
  },
]

export function AchievementForm({ weekId, initial, onSuccess, onCancel }: AchievementFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [detail, setDetail] = useState(initial?.detail ?? '')
  const [category, setCategory] = useState<AchievementCategory>((initial?.category as AchievementCategory | undefined) ?? 'DELIVERY')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const activeCategoryMeta = CATEGORIES.find((c) => c.value === category) ?? CATEGORIES[1]!

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    setError('')
    startTransition(async () => {
      const data = {
        title: title.trim(),
        detail: detail.trim() || undefined,
        category,
      }
      const result = initial
        ? await updateAchievement(initial.id, weekId, data)
        : await createAchievement(weekId, data)

      if (result.success) {
        onSuccess()
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="ach-title">Title *</label>
          <input
            id="ach-title"
            className={styles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={activeCategoryMeta.titlePlaceholder}
            required
            autoFocus
          />
        </div>
        <div className={styles.field} style={{ flex: '0 0 150px' }}>
          <label className={styles.label} htmlFor="ach-category">Category</label>
          <select
            id="ach-category"
            className={styles.select}
            value={category}
            onChange={(e) => setCategory(e.target.value as AchievementCategory)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="ach-detail">Detail (optional)</label>
        <textarea
          id="ach-detail"
          className={styles.textarea}
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder={activeCategoryMeta.detailPlaceholder}
          rows={3}
        />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button type="submit" size="sm" disabled={isPending || !title.trim()}>
          {isPending ? 'Saving…' : initial ? 'Save changes' : 'Add achievement'}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
