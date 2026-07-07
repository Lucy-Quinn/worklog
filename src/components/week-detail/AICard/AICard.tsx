'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/Button'
import { generateAISummary } from '@/app/actions/ai'
import styles from './AICard.module.scss'

type AICardProps = {
  weekId: string
  conciseSummary: string | null
  reviewSummary: string | null
}

type Tab = 'concise' | 'review'

export function AICard({ weekId, conciseSummary, reviewSummary }: AICardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('concise')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const hasContent = conciseSummary || reviewSummary
  const activeContent = activeTab === 'concise' ? conciseSummary : reviewSummary

  const handleGenerate = () => {
    setError('')
    startTransition(async () => {
      const result = await generateAISummary(weekId)
      if (!result.success) setError(result.error)
    })
  }

  const handleCopy = () => {
    const text = activeContent
    if (!text) return
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.titleRow}>
          <span className={styles.sparkle}>✦</span>
          <h2 className={styles.title}>AI Summary</h2>
          {hasContent && (
            <span className={styles.stub}>stub · mock</span>
          )}
        </div>
        <div className={styles.actions}>
          {hasContent && activeContent && (
            <Button variant="ghost" size="sm" onClick={handleCopy}>
              {copied ? '✓ Copied' : 'Copy'}
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleGenerate}
            disabled={isPending}
          >
            {isPending ? 'Generating…' : hasContent ? 'Regenerate' : 'Generate'}
          </Button>
        </div>
      </div>

      {hasContent && (
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'concise' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('concise')}
          >
            Concise
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'review' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('review')}
          >
            Performance review
          </button>
        </div>
      )}

      <div className={styles.body}>
        {isPending && (
          <div className={styles.skeleton}>
            <div className={styles.skeletonLine} style={{ width: '90%' }} />
            <div className={styles.skeletonLine} style={{ width: '75%' }} />
            <div className={styles.skeletonLine} style={{ width: '85%' }} />
          </div>
        )}

        {!isPending && !hasContent && (
          <p className={styles.empty}>
            Generate a summary from this week&apos;s logged data. The concise version is good for stand-ups; the review version is optimised for performance review cycles.
          </p>
        )}

        {!isPending && hasContent && (
          <p className={styles.content}>{activeContent ?? 'No summary for this view yet.'}</p>
        )}

        {error && <p className={styles.error}>{error}</p>}
      </div>
    </div>
  )
}
