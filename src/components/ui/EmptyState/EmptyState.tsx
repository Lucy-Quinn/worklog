import type { ReactNode } from 'react'
import styles from './EmptyState.module.scss'

type EmptyStateProps = {
  message: string
  action?: ReactNode
}

export function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <span className={styles.message}>{message}</span>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
