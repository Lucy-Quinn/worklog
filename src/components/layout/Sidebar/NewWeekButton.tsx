'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { getOrCreateCurrentWeek } from '@/app/actions/weeks'
import styles from './Sidebar.module.scss'

type NewWeekButtonProps = {
  currentWeekId?: string
}

export function NewWeekButton({ currentWeekId }: NewWeekButtonProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleClick = () => {
    if (currentWeekId) {
      router.push(`/weeks/${currentWeekId}`)
      return
    }
    startTransition(async () => {
      const result = await getOrCreateCurrentWeek()
      if (result.success) {
        router.push(`/weeks/${result.data.id}`)
      }
    })
  }

  const buttonLabel = isPending ? 'Opening…' : currentWeekId ? '→ This Week' : '+ This Week'

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={`${styles.newWeekButton} ${currentWeekId ? styles.newWeekButtonExists : ''}`}
    >
      {buttonLabel}
    </button>
  )
}
