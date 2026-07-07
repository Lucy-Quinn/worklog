'use client'

import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import styles from './FormShell.module.scss'

type FormShellProps = {
  children: ReactNode
  onSubmit: (event: React.FormEvent) => void
  isPending: boolean
  submitLabel: string
  submitDisabled?: boolean
  onCancel: () => void
  onDelete?: () => void
  error?: string
}

export function FormShell({
  children,
  onSubmit,
  isPending,
  submitLabel,
  submitDisabled,
  onCancel,
  onDelete,
  error,
}: FormShellProps) {
  return (
    <form onSubmit={onSubmit} className={styles.form}>
      {children}

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button type="submit" size="sm" disabled={isPending || submitDisabled}>
          {isPending ? 'Saving…' : submitLabel}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        {onDelete && (
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={onDelete}
            className={styles.deleteAction}
          >
            Delete
          </Button>
        )}
      </div>
    </form>
  )
}
