'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import styles from './SearchBar.module.scss'

export function SearchBar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [value, setValue] = useState(searchParams.get('q') ?? '')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sync if URL changes externally
  useEffect(() => {
    setValue(searchParams.get('q') ?? '')
  }, [searchParams])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    setValue(next)

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      const params = new URLSearchParams()
      if (next.trim()) params.set('q', next.trim())
      router.push(next.trim() ? `/?${params.toString()}` : '/')
    }, 300)
  }

  const handleClear = () => {
    setValue('')
    if (timerRef.current) clearTimeout(timerRef.current)
    router.push('/')
  }

  return (
    <div className={styles.wrapper}>
      <span className={styles.icon}>⌕</span>
      <input
        type="search"
        value={value}
        onChange={handleChange}
        placeholder="Search weeks, PRs, tickets, achievements…"
        className={styles.input}
        aria-label="Search"
      />
      {value && (
        <button className={styles.clear} onClick={handleClear} aria-label="Clear search">
          ✕
        </button>
      )}
    </div>
  )
}
