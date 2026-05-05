import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import styles from './SectionShell.module.scss'

type SectionShellProps = {
  title: string
  count?: number
  onAdd?: () => void
  addLabel?: string
  children: ReactNode
  isAdding?: boolean
}

export function SectionShell({
  title,
  count,
  onAdd,
  addLabel = 'Add',
  children,
  isAdding = false,
}: SectionShellProps) {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>{title}</h2>
          {count !== undefined && count > 0 && (
            <span className={styles.count}>{count}</span>
          )}
        </div>
        {onAdd && !isAdding && (
          <Button variant="ghost" size="sm" onClick={onAdd}>
            <span className={styles.plusIcon}>+</span> {addLabel}
          </Button>
        )}
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  )
}
