// ─── Model types ─────────────────────────────────────────────────────────────
// Defined inline so this file works before `prisma generate` has been run.
// Keep in sync with prisma/schema.prisma.

export type Week = {
  id: string
  weekStart: Date
  summary: string | null
  aiConciseSummary: string | null
  aiReviewSummary: string | null
  createdAt: Date
  updatedAt: Date
}

export type PullRequest = {
  id: string
  title: string
  link: string | null
  status: string
  notes: string | null
  weekId: string
  ticketId: string | null
  createdAt: Date
  updatedAt: Date
}

export type Ticket = {
  id: string
  ticketKey: string
  title: string
  url: string
  notes: string | null
  weekId: string
  createdAt: Date
  updatedAt: Date
}

export type Achievement = {
  id: string
  title: string
  detail: string | null
  category: string
  weekId: string
  initiativeId: string | null
  prId: string | null
  prIds: string[]
  isHighlight: boolean
  companyValues: string[]
  createdAt: Date
  updatedAt: Date
}

export type Initiative = {
  id: string
  title: string
  description: string | null
  status: string
  category: string | null
  startedAt: Date
  completedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export type Note = {
  id: string
  content: string
  weekId: string
  createdAt: Date
  updatedAt: Date
}

// ─── Enum types (SQLite stores these as strings) ─────────────────────────────

export type PRStatus = 'OPENED' | 'MERGED' | 'REVIEWED'

export type CompanyValue = 'CARE' | 'DRIVE' | 'EXCELLENCE'

export type AchievementCategory =
  | 'IMPACT'
  | 'COLLABORATION'
  | 'INITIATIVE'
  | 'DELIVERY'
  | 'QUALITY'
  | 'RECOGNITION'
  | 'LEADERSHIP'

// ─── Composite types with relations ──────────────────────────────────────────

export type WeekWithCounts = Week & {
  _count: {
    pullRequests: number
    tickets: number
    achievements: number
    notes: number
  }
  achievements: Pick<Achievement, 'title' | 'category'>[]
}

export type WeekWithRelations = Week & {
  pullRequests: PullRequest[]
  tickets: Ticket[]
  achievements: Achievement[]
  notes: Note[]
}

export type PullRequestWithWeek = PullRequest & {
  week: Pick<Week, 'weekStart'>
}

export type AchievementWithWeek = Achievement & {
  week: Pick<Week, 'id' | 'weekStart' | 'aiReviewSummary'>
  initiative: { id: string; title: string } | null
}

// ─── Form input types ─────────────────────────────────────────────────────────

export type PRInput = {
  title: string
  link?: string
  status: PRStatus
  notes?: string
  ticketId?: string | null
}

export type TicketInput = {
  ticketKey: string
  title: string
  url: string
  notes?: string
}

export type AchievementInput = {
  title: string
  detail?: string
  category: AchievementCategory
  initiativeId?: string | null
  prIds?: string[]
  isHighlight?: boolean
  companyValues?: string[]
}

export type InitiativeStatus = 'ACTIVE' | 'COMPLETED'

export type InitiativeInput = {
  title: string
  description?: string
  status: InitiativeStatus
  category?: AchievementCategory | null
  startedAt?: Date
  completedAt?: Date | null
}

// ─── Server action result ─────────────────────────────────────────────────────

export type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string }
