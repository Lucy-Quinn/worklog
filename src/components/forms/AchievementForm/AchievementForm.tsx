'use client'

import { useState, useTransition } from 'react'
import { FormShell } from '@/components/ui/FormShell'
import { Button } from '@/components/ui/Button'
import { RichTextarea } from '@/components/ui/RichTextarea'
import { createAchievement, updateAchievement } from '@/app/actions/achievements'
import { createInitiative } from '@/app/actions/initiatives'
import { COMPANY_VALUES } from '@/lib/constants'
import type { Achievement, AchievementCategory, Initiative } from '@/types'
import styles from '../forms.module.scss'

const FORM_COMPANY_VALUES = COMPANY_VALUES.filter((option) => option.value !== '')

type AchievementFormProps = {
  weekId: string
  initiatives: Initiative[]
  initial?: Achievement
  onSuccess: () => void
  onCancel: () => void
  onDelete?: () => void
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
    label: 'Growth',
    titlePlaceholder: 'e.g. Proactively flagged a missing rate-limit before launch',
    detailPlaceholder: 'What did you notice or act on that wasn\'t in the plan? What was the result?',
  },
  {
    value: 'RECOGNITION',
    label: 'Recognition',
    titlePlaceholder: 'e.g. Promoted to Senior Engineer',
    detailPlaceholder: 'What was the recognition and what contributed to it?',
  },
  {
    value: 'LEADERSHIP',
    label: 'Leadership',
    titlePlaceholder: 'e.g. Led the incident response for the payment outage',
    detailPlaceholder: 'What did you drive or own? Who did you bring along or unblock?',
  },
]

export function AchievementForm({ weekId, initiatives: initialInitiatives, initial, onSuccess, onCancel, onDelete }: AchievementFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [detail, setDetail] = useState(initial?.detail ?? '')
  const [category, setCategory] = useState<AchievementCategory>((initial?.category as AchievementCategory | undefined) ?? 'DELIVERY')
  const [initiativeId, setInitiativeId] = useState<string>(initial?.initiativeId ?? '')
  const [initiatives, setInitiatives] = useState<Initiative[]>(initialInitiatives)
  const [isHighlight, setIsHighlight] = useState(initial?.isHighlight ?? false)
  const [companyValues, setCompanyValues] = useState<string[]>(initial?.companyValues ?? [])

  const toggleCompanyValue = (companyValue: string) => {
    setCompanyValues((prev) => prev.includes(companyValue) ? prev.filter((existing) => existing !== companyValue) : [...prev, companyValue])
  }

  // Inline new-initiative state
  const [isCreatingInitiative, setIsCreatingInitiative] = useState(false)
  const [newInitiativeTitle, setNewInitiativeTitle] = useState('')
  const [initiativeError, setInitiativeError] = useState('')
  const [isCreatingInitiativePending, startCreateInitiative] = useTransition()

  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const activeCategoryMeta = CATEGORIES.find((cat) => cat.value === category) ?? CATEGORIES[1]!

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return

    setError('')
    startTransition(async () => {
      const data = {
        title: title.trim(),
        detail: detail.trim() || undefined,
        category,
        initiativeId: initiativeId || null,
        isHighlight,
        companyValues,
      }
      const result = initial
        ? await updateAchievement(initial.id, weekId, data)
        : await createAchievement(weekId, data)

      if (result.success) onSuccess()
      else setError(result.error)
    })
  }

  const handleCreateInitiative = () => {
    if (!newInitiativeTitle.trim()) return
    setInitiativeError('')
    startCreateInitiative(async () => {
      const result = await createInitiative({
        title: newInitiativeTitle.trim(),
        status: 'ACTIVE',
      })
      if (result.success) {
        setInitiatives([...initiatives, result.data])
        setInitiativeId(result.data.id)
        setNewInitiativeTitle('')
        setIsCreatingInitiative(false)
      } else {
        setInitiativeError(result.error)
      }
    })
  }

  return (
    <FormShell
      onSubmit={handleSubmit}
      isPending={isPending}
      submitLabel={initial ? 'Save changes' : 'Add achievement'}
      submitDisabled={!title.trim()}
      onCancel={onCancel}
      onDelete={initial && onDelete ? onDelete : undefined}
      error={error}
    >
      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="ach-title">Title *</label>
          <input
            id="ach-title"
            className={styles.input}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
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
            onChange={(event) => setCategory(event.target.value as AchievementCategory)}
          >
            {CATEGORIES.map((categoryOption) => (
              <option key={categoryOption.value} value={categoryOption.value}>{categoryOption.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor="ach-initiative">Initiative (optional)</label>
          {!isCreatingInitiative && (
            <button
              type="button"
              className={styles.inlineLink}
              onClick={() => setIsCreatingInitiative(true)}
            >
              + New initiative
            </button>
          )}
        </div>
        {isCreatingInitiative ? (
          <div className={styles.inlineCreate}>
            <input
              className={styles.input}
              value={newInitiativeTitle}
              onChange={(event) => setNewInitiativeTitle(event.target.value)}
              placeholder="e.g. Mobile Optimisation Sprint"
              autoFocus
              onKeyDown={(event) => {
                if (event.key === 'Enter') { event.preventDefault(); handleCreateInitiative() }
                if (event.key === 'Escape') { setIsCreatingInitiative(false); setNewInitiativeTitle(''); setInitiativeError('') }
              }}
            />
            <Button
              type="button"
              size="sm"
              onClick={handleCreateInitiative}
              disabled={!newInitiativeTitle.trim() || isCreatingInitiativePending}
            >
              {isCreatingInitiativePending ? 'Creating…' : 'Create'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => { setIsCreatingInitiative(false); setNewInitiativeTitle(''); setInitiativeError('') }}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <select
            id="ach-initiative"
            className={styles.select}
            value={initiativeId}
            onChange={(event) => setInitiativeId(event.target.value)}
          >
            <option value="">— No initiative —</option>
            {initiatives.map((initiative) => (
              <option key={initiative.id} value={initiative.id}>
                {initiative.title}{initiative.status === 'COMPLETED' ? ' (completed)' : ''}
              </option>
            ))}
          </select>
        )}
        {initiativeError && <p className={styles.error}>{initiativeError}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="ach-detail">Detail (optional)</label>
        <RichTextarea
          id="ach-detail"
          value={detail}
          onChange={setDetail}
          placeholder={activeCategoryMeta.detailPlaceholder}
          rows={3}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Demonstrates (optional)</label>
        <div className={styles.valueChips}>
          {FORM_COMPANY_VALUES.map((companyValue) => (
            <button
              key={companyValue.value}
              type="button"
              className={`${styles.valueChip} ${companyValues.includes(companyValue.value) ? styles.valueChipActive : ''}`}
              onClick={() => toggleCompanyValue(companyValue.value)}
            >
              {companyValue.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className={`${styles.highlightToggle} ${isHighlight ? styles.highlightToggleActive : ''}`}
        onClick={() => setIsHighlight(!isHighlight)}
      >
        {isHighlight ? '★' : '☆'} Highlight for review
      </button>
    </FormShell>
  )
}
