'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useClickOutside } from '@/hooks/useClickOutside'
import styles from './Select.module.scss'

export type SelectOption<Value extends string = string> = {
  value: Value
  label: string
}

type SelectProps<Value extends string> = {
  value: Value | ''
  options: SelectOption<Value>[]
  onChange: (value: Value) => void
  id?: string
  placeholder?: string
  ariaLabel?: string
  variant?: 'field' | 'pill' | 'compact' | 'badge'
  className?: string
}

export function Select<Value extends string>({
  value,
  options,
  onChange,
  id,
  placeholder = 'Select…',
  ariaLabel,
  variant = 'field',
  className = '',
}: SelectProps<Value>) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = options[selectedIndex]

  useClickOutside(rootRef, isOpen, useCallback(() => setIsOpen(false), []))

  useEffect(() => {
    if (isOpen) listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [isOpen, activeIndex])

  const open = () => {
    setActiveIndex(Math.max(selectedIndex, 0))
    setIsOpen(true)
  }

  const choose = (index: number) => {
    const option = options[index]
    if (option) onChange(option.value)
    setIsOpen(false)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        open()
      }
      return
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((index) => Math.min(index + 1, options.length - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex((index) => Math.max(index - 1, 0))
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(0)
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(options.length - 1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        choose(activeIndex)
        break
      case 'Escape':
        event.preventDefault()
        setIsOpen(false)
        break
      case 'Tab':
        setIsOpen(false)
        break
    }
  }

  return (
    <div ref={rootRef} className={`${styles.root} ${styles[variant]} ${className}`}>
      <button
        type="button"
        id={id}
        className={`${styles.trigger} ${isOpen ? styles.triggerOpen : ''}`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={handleKeyDown}
      >
        <span className={`${styles.value} ${selected ? '' : styles.placeholder}`}>
          {selected ? selected.label : placeholder}
        </span>
        <span className={styles.chevron} aria-hidden="true" />
      </button>

      {isOpen && (
        <ul ref={listRef} id={listId} role="listbox" className={styles.menu}>
          {options.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={index === selectedIndex}
              className={[
                styles.option,
                index === activeIndex ? styles.optionActive : '',
                index === selectedIndex ? styles.optionSelected : '',
              ].join(' ')}
              // Keeps focus on the trigger so the keyboard keeps working after a click.
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={(event) => {
                // Stops a wrapping <label> from re-clicking the trigger and reopening the menu.
                event.preventDefault()
                choose(index)
              }}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
