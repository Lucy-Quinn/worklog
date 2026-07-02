import type { PRStatus, AchievementCategory } from '@/types'
import styles from './Badge.module.scss'

type PRStatusBadgeProps = {
  type: 'pr-status'
  value: PRStatus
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
  REVIEWED: 'Reviewed',
}

const CATEGORY_LABELS: Record<AchievementCategory, string> = {
  IMPACT: 'Impact',
  COLLABORATION: 'Collaboration',
  INITIATIVE: 'Growth',
  DELIVERY: 'Delivery',
  QUALITY: 'Quality',
  RECOGNITION: 'Recognition',
  LEADERSHIP: 'Leadership',
}

export function Badge(props: BadgeProps) {
  if (props.type === 'pr-status') {
    const className = `${styles.badge} ${styles[`prStatus${props.value}`]}`
    return <span className={className}>{PR_STATUS_LABELS[props.value]}</span>
  }

  if (props.type === 'category') {
    const className = `${styles.badge} ${styles[`category${props.value}`]}`
    return <span className={className}>{CATEGORY_LABELS[props.value]}</span>
  }

  const colorClass = props.color ? styles[`generic${props.color}`] : styles.genericBlue
  return <span className={`${styles.badge} ${colorClass}`}>{props.value}</span>
}
