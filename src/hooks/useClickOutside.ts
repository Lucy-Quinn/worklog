import { useEffect, type RefObject } from 'react'

// Calls `onOutsideClick` when the user presses the mouse anywhere outside `ref` while `isActive`.
export const useClickOutside = (ref: RefObject<HTMLElement | null>, isActive: boolean, onOutsideClick: () => void) => {
  useEffect(() => {
    if (!isActive) return
    const handlePointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) onOutsideClick()
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [ref, isActive, onOutsideClick])
}
