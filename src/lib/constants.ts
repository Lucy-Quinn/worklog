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

// Mirrors the self-assessment questions in Blacklane's Talent Review cycle (Leapsome).
export const REVIEW_VALUES: { value: string; label: string; prompt: string }[] = [
  { value: 'CARE', label: 'Care', prompt: 'How you support and collaborate with others' },
  { value: 'DRIVE', label: 'Drive', prompt: 'Ownership beyond your scope, initiative, resilience and adapting' },
  { value: 'EXCELLENCE', label: 'Excellence', prompt: 'Quality, customer focus and data-driven decisions' },
]

// Achievements in these categories are shown as "Recognition and feedback" in the Impact field.
export const RECOGNITION_CATEGORIES: AchievementCategory[] = ['RECOGNITION', 'LEADERSHIP']

export const REVIEW_IMPACT_PROMPTS = [
  'Significant projects or initiatives you worked on',
  'Measurable outcomes (improvements, efficiencies, revenue, customer satisfaction)',
  'Challenges you overcame and how you handled them',
  'Recognition or feedback that shows your impact',
]

export const COMPANY_VALUES: { value: string; label: string }[] = [
  { value: '', label: 'All values' },
  { value: 'CARE', label: 'Care' },
  { value: 'DRIVE', label: 'Drive' },
  { value: 'EXCELLENCE', label: 'Excellence' },
]
