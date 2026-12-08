import { Select } from '@/components/ui/Select'
import { CATEGORY_LABELS } from '@/lib/constants'
import type { PRStatus, AchievementCategory } from '@/types'
import styles from './Badge.module.scss'

type PRStatusBadgeProps = {
  type: 'pr-status'
  value: PRStatus
  onChange?: (status: PRStatus) => void
}

type CategoryBadgeProps = {
  type: 'category'
  value: AchievementCategory
}

type GenericBadgeProps = {
  type: 'generic'
  value: string
  color?: 'blue' | 'green' | 'amber' | 'violet' | 'cyan' | 'teal'
}

type BadgeProps = PRStatusBadgeProps | CategoryBadgeProps | GenericBadgeProps

const PR_STATUS_LABELS: Record<PRStatus, string> = {
  OPENED: 'Opened',
  MERGED: 'Merged',
  REVIEWED: 'In review',
}

const PR_STATUS_OPTIONS = (Object.keys(PR_STATUS_LABELS) as PRStatus[]).map((status) => ({
  value: status,
  label: PR_STATUS_LABELS[status],
}))

export function Badge(props: BadgeProps) {
  if (props.type === 'pr-status') {
    const className = `${styles.badge} ${styles[`prStatus${props.value}`]}`
    if (props.onChange) {
      return (
        <Select
          variant="badge"
          className={className}
          value={props.value}
          options={PR_STATUS_OPTIONS}
          onChange={props.onChange}
          ariaLabel="Change status"
        />
      )
    }
    return <span className={className}>{PR_STATUS_LABELS[props.value]}</span>
  }

  if (props.type === 'category') {
    const className = `${styles.badge} ${styles[`category${props.value}`]}`
    return <span className={className}>{CATEGORY_LABELS[props.value]}</span>
  }

  const colorClass = props.color ? styles[`generic${props.color}`] : styles.genericBlue
  return <span className={`${styles.badge} ${colorClass}`}>{props.value}</span>
}
