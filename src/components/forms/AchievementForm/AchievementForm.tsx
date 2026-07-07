'use client'

import { useState, useTransition, useMemo } from 'react'
import { FormShell } from '@/components/ui/FormShell'
import { Button } from '@/components/ui/Button'
import { RichTextarea } from '@/components/ui/RichTextarea'
import { createAchievement, updateAchievement } from '@/app/actions/achievements'
import { createInitiative } from '@/app/actions/initiatives'
import { COMPANY_VALUES } from '@/lib/constants'
import { formatWeekLabel } from '@/lib/utils'
import type { Achievement, AchievementCategory, Initiative, PullRequestWithWeek } from '@/types'
import styles from '../forms.module.scss'

const FORM_COMPANY_VALUES = COMPANY_VALUES.filter((option) => option.value !== '')

type AchievementFormProps = {
  weekId: string
  initiatives: Initiative[]
  allPullRequests: PullRequestWithWeek[]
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

export function AchievementForm({ weekId, initiatives: initialInitiatives, allPullRequests, initial, onSuccess, onCancel, onDelete }: AchievementFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [detail, setDetail] = useState(initial?.detail ?? '')
  const [category, setCategory] = useState<AchievementCategory>((initial?.category as AchievementCategory | undefined) ?? 'DELIVERY')
  const [initiativeId, setInitiativeId] = useState<string>(initial?.initiativeId ?? '')

  // Merge legacy prId with prIds for backwards compat
  const [prIds, setPrIds] = useState<string[]>(() => {
    const ids = new Set([...(initial?.prIds ?? []), ...(initial?.prId ? [initial.prId] : [])])
    return Array.from(ids)
  })
  const [prSearch, setPrSearch] = useState('')
  const [prDropdownOpen, setPrDropdownOpen] = useState(false)

  const selectedPrs = allPullRequests.filter((pr) => prIds.includes(pr.id))

  // Deduplicate unselected PRs by title (most recent week wins) so carried-over
  // copies don't appear as separate entries in the dropdown.
  const availablePrs = useMemo(() => {
    const unselected = allPullRequests.filter((pr) => !prIds.includes(pr.id))
    const byTitle = new Map<string, PullRequestWithWeek>()
    for (const pr of unselected) {
      const key = pr.title.toLowerCase()
      const existing = byTitle.get(key)
      if (!existing || pr.week.weekStart > existing.week.weekStart) {
        byTitle.set(key, pr)
      }
    }
    const search = prSearch.toLowerCase()
    return Array.from(byTitle.values()).filter((pr) => pr.title.toLowerCase().includes(search))
  }, [allPullRequests, prIds, prSearch])

  const handlePrAdd = (prId: string) => {
    setPrIds((prev) => [...prev, prId])
    setPrSearch('')
    setPrDropdownOpen(false)
  }

  const handlePrRemove = (prId: string) => {
    setPrIds((prev) => prev.filter((id) => id !== prId))
  }

  const [initiatives, setInitiatives] = useState<Initiative[]>(initialInitiatives)
  const [isHighlight, setIsHighlight] = useState(initial?.isHighlight ?? false)
  const [companyValues, setCompanyValues] = useState<string[]>(initial?.companyValues ?? [])

  const toggleCompanyValue = (companyValue: string) => {
    setCompanyValues((prev) =>
      prev.includes(companyValue) ? prev.filter((existing) => existing !== companyValue) : [...prev, companyValue],
    )
  }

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
        prIds,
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
      const result = await createInitiative({ title: newInitiativeTitle.trim(), status: 'ACTIVE' })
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
            <button type="button" className={styles.inlineLink} onClick={() => setIsCreatingInitiative(true)}>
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
            <Button type="button" size="sm" onClick={handleCreateInitiative} disabled={!newInitiativeTitle.trim() || isCreatingInitiativePending}>
              {isCreatingInitiativePending ? 'Creating…' : 'Create'}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => { setIsCreatingInitiative(false); setNewInitiativeTitle(''); setInitiativeError('') }}>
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

      {allPullRequests.length > 0 && (
        <div className={styles.field}>
          <label className={styles.label}>Linked PRs (optional)</label>
          {selectedPrs.length > 0 && (
            <div className={styles.prChips}>
              {selectedPrs.map((pr) => (
                <span key={pr.id} className={styles.prChip}>
                  <span className={styles.prChipTitle}>{pr.title}</span>
                  <span className={styles.prChipWeek}>{formatWeekLabel(pr.week.weekStart)}</span>
                  <button type="button" className={styles.prChipRemove} onClick={() => handlePrRemove(pr.id)}>✕</button>
                </span>
              ))}
            </div>
          )}
          <div className={styles.prCombobox}>
            <input
              id="ach-pr"
              className={styles.input}
              value={prSearch}
              placeholder={selectedPrs.length > 0 ? 'Add another PR…' : 'Search PRs…'}
              autoComplete="off"
              onFocus={() => setPrDropdownOpen(true)}
              onBlur={() => setTimeout(() => setPrDropdownOpen(false), 150)}
              onChange={(event) => { setPrSearch(event.target.value); setPrDropdownOpen(true) }}
            />
            {prDropdownOpen && (availablePrs.length > 0 || prSearch) && (
              <div className={styles.prDropdown}>
                {availablePrs.map((pr) => (
                  <button
                    key={pr.id}
                    type="button"
                    className={styles.prDropdownItem}
                    onMouseDown={() => handlePrAdd(pr.id)}
                  >
                    <span className={styles.prDropdownTitle}>{pr.title}</span>
                    <span className={styles.prDropdownWeek}>{formatWeekLabel(pr.week.weekStart)}</span>
                  </button>
                ))}
                {availablePrs.length === 0 && prSearch && (
                  <span className={styles.prDropdownEmpty}>No PRs match &ldquo;{prSearch}&rdquo;</span>
                )}
              </div>
            )}
          </div>
        </div>
      )}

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
