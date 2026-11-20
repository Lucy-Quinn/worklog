import { CATEGORY_LABELS, RECOGNITION_CATEGORIES, REVIEW_VALUES, VALUE_LABEL_MAP } from '@/lib/constants'
import { sortEvidence } from '@/lib/reviewEvidence'
import { formatDate, formatWeekLabel } from '@/lib/utils'
import type { ReviewExportData } from '@/app/actions/reviewExport'
import type { AchievementCategory } from '@/types'

type ExportAchievement = ReviewExportData['achievements'][number]
type ExportPullRequest = ReviewExportData['pullRequests'][number]

const categoryLabel = (category: string) =>
  CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] ?? category

const indent = (text: string, prefix: string) =>
  text.trim().split('\n').map((line) => (line.trim() ? `${prefix}${line}` : '')).join('\n')

const formatAchievement = (
  achievement: ExportAchievement,
  pullRequestById: Map<string, ExportPullRequest>,
): string[] => {
  const meta = [
    categoryLabel(achievement.category),
    ...(achievement.isHighlight ? ['Highlight'] : []),
    ...(achievement.companyValues?.length
      ? [`Values: ${achievement.companyValues.map((value) => VALUE_LABEL_MAP[value] ?? value).join(', ')}`]
      : []),
    `Week of ${formatWeekLabel(achievement.week.weekStart)}`,
  ]
  const lines = [`- **${achievement.title}** (${meta.join(' | ')})`]
  if (achievement.detail?.trim()) lines.push(indent(achievement.detail, '  '))

  const linkedIds = [...new Set([...(achievement.prIds ?? []), ...(achievement.prId ? [achievement.prId] : [])])]
  const linked = linkedIds.map((id) => pullRequestById.get(id)).filter((pr): pr is ExportPullRequest => !!pr)
  if (linked.length > 0) {
    lines.push('  Related PRs:')
    for (const pr of linked) lines.push(`  - ${pr.title}${pr.link ? ` (${pr.link})` : ''}`)
  }
  return lines
}

// Plain markdown in the same four sections as Leapsome: Care, Drive, Excellence, Impact.
export const toReviewMarkdown = (data: ReviewExportData, rangeLabel: string): string => {
  const pullRequestById = new Map(data.pullRequests.map((pr) => [pr.id, pr]))
  const lines: string[] = [`# Work Log Review: ${rangeLabel}`, '']

  if (data.achievements.length === 0 && data.initiatives.length === 0) {
    lines.push('No achievements found in this period.', '')
    return lines.join('\n').trimEnd() + '\n'
  }

  const sorted = sortEvidence(data.achievements)
  const formatAll = (items: ExportAchievement[]) =>
    items.flatMap((achievement) => formatAchievement(achievement, pullRequestById))

  for (const { value, label } of REVIEW_VALUES) {
    const items = sorted.filter((achievement) => achievement.companyValues?.includes(value))
    lines.push(`## ${label}`)
    lines.push(...(items.length > 0 ? formatAll(items) : ['No examples tagged in this period.']), '')
  }

  const isRecognition = (achievement: ExportAchievement) =>
    RECOGNITION_CATEGORIES.includes(achievement.category as AchievementCategory)
  const recognition = sorted.filter(isRecognition)
  const projectItems = sorted.filter((achievement) => !isRecognition(achievement))

  lines.push('## Impact', '')

  // Every initiative that ran in the period gets a block, even without achievements.
  const initiativeGroups = new Map<string, { initiative: ReviewExportData['initiatives'][number]; items: ExportAchievement[] }>()
  for (const initiative of data.initiatives) initiativeGroups.set(initiative.id, { initiative, items: [] })
  const standalone: ExportAchievement[] = []
  for (const achievement of projectItems) {
    if (achievement.initiative) {
      const group = initiativeGroups.get(achievement.initiative.id)
        ?? { initiative: achievement.initiative, items: [] }
      group.items.push(achievement)
      initiativeGroups.set(achievement.initiative.id, group)
    } else {
      standalone.push(achievement)
    }
  }

  for (const { initiative, items } of initiativeGroups.values()) {
    lines.push(`### ${initiative.title}`)
    const dates = initiative.completedAt
      ? `${formatDate(initiative.startedAt)} to ${formatDate(initiative.completedAt)}`
      : `Started ${formatDate(initiative.startedAt)}`
    const status = initiative.status === 'COMPLETED' ? 'Completed' : 'Active'
    lines.push(`Status: ${status} | ${dates}${initiative.category ? ` | ${categoryLabel(initiative.category)}` : ''}`)
    if (initiative.description?.trim()) lines.push('', initiative.description.trim())
    lines.push('', items.length > 0 ? 'Achievements:' : 'No achievements logged in this period.')
    lines.push(...formatAll(items), '')
  }

  if (standalone.length > 0) {
    lines.push('### No initiative', ...formatAll(standalone), '')
  }

  if (recognition.length > 0) {
    lines.push('### Recognition and feedback', ...formatAll(recognition), '')
  }

  return lines.join('\n').trimEnd() + '\n'
}
