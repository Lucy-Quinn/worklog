import type { AchievementCategory } from '@/types'

export const THEME_STORAGE_KEY = 'theme'

export const CATEGORY_LABELS: Record<AchievementCategory, string> = {
  IMPACT: 'Impact',
  DELIVERY: 'Delivery',
  QUALITY: 'Quality',
  COLLABORATION: 'Collaboration',
  INITIATIVE: 'Growth',
  LEADERSHIP: 'Leadership',
  RECOGNITION: 'Recognition',
}

export const VALUE_LABEL_MAP: Record<string, string> = {
  CARE: 'Care',
  DRIVE: 'Drive',
  EXCELLENCE: 'Excellence',
}

export const COMPANY_VALUES: { value: string; label: string }[] = [
  { value: '', label: 'All values' },
  { value: 'CARE', label: 'Care' },
  { value: 'DRIVE', label: 'Drive' },
  { value: 'EXCELLENCE', label: 'Excellence' },
]
