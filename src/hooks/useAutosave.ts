'use client'

import { useEffect, useRef, useState } from 'react'

export type SaveState = 'idle' | 'saving' | 'saved'

export function useAutosave(
  value: string,
  save: (value: string) => Promise<unknown>,
  delay = 800,
): SaveState {
  const [state, setState] = useState<SaveState>('idle')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const resetRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    setState('saving')

    if (timerRef.current) clearTimeout(timerRef.current)
    if (resetRef.current) clearTimeout(resetRef.current)

    timerRef.current = setTimeout(() => {
      save(value)
        .then(() => {
          setState('saved')
          resetRef.current = setTimeout(() => setState('idle'), 2000)
        })
        .catch(() => setState('idle'))
    }, delay)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps
  // `save` and `delay` are intentionally omitted — they should be stable refs

  return state
}
