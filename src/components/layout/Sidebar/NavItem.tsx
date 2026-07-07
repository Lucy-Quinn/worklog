'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './Sidebar.module.scss'

type NavItemProps = {
  href: string
  label: string
  icon?: string
}

export function NavItem({ href, label, icon }: NavItemProps) {
  const pathname = usePathname()
  const isActive = pathname === href || (href !== '/' && pathname.startsWith(href))

  return (
    <Link href={href} className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}>
      {icon && <span className={styles.navIcon}>{icon}</span>}
      <span>{label}</span>
    </Link>
  )
}

type WeekNavItemProps = {
  id: string
  label: string
  isCurrent: boolean
}

export function WeekNavItem({ id, label, isCurrent }: WeekNavItemProps) {
  const pathname = usePathname()
  const href = `/weeks/${id}`
  const isActive = pathname === href

  return (
    <Link
      href={href}
      scroll={false}
      className={`${styles.weekNavItem} ${isActive ? styles.weekNavItemActive : ''}`}
    >
      <span className={styles.weekNavLabel}>{label}</span>
      {isCurrent && <span className={styles.currentDot} title="Current week" />}
    </Link>
  )
}
