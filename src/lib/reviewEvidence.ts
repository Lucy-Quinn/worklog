import { formatWeekRange, stripMarkdown } from '@/lib/utils'

export type EvidenceItem = {
  title: string
  detail: string | null
  isHighlight: boolean
  initiative: { title: string } | null
  week: { weekStart: Date }
}

export type ImpactGroup<Item extends EvidenceItem = EvidenceItem> = {
  title: string
  items: Item[]
}

// Highlights first, then oldest to newest.
export const sortEvidence = <Item extends Pick<EvidenceItem, 'isHighlight' | 'week'>>(items: Item[]): Item[] =>
  [...items].sort(
    (first, second) =>
      Number(second.isHighlight) - Number(first.isHighlight)
      || first.week.weekStart.getTime() - second.week.weekStart.getTime(),
  )

const formatItem = (item: EvidenceItem, showInitiative: boolean): string => {
  const context = [showInitiative ? item.initiative?.title : null, formatWeekRange(item.week.weekStart)]
    .filter(Boolean)
    .join(', ')
  const detail = item.detail?.trim() ? stripMarkdown(item.detail).replace(/\n+/g, '\n  ') : ''
  return `- ${item.isHighlight ? '★ ' : ''}${item.title} (${context})${detail ? `\n  ${detail}` : ''}`
}

// Plain text, ready to paste into a self-assessment field.
export const toEvidenceText = (items: EvidenceItem[], { showInitiative = true } = {}): string =>
  sortEvidence(items).map((item) => formatItem(item, showInitiative)).join('\n')

// The Impact field: projects (one block per initiative), then recognition and feedback.
export const toImpactText = (projects: ImpactGroup[], recognition: EvidenceItem[]): string => {
  const sections: string[] = []
  if (projects.length > 0) {
    sections.push(
      ['Projects', ...projects.map((group) => `${group.title}\n${toEvidenceText(group.items, { showInitiative: false })}`)].join('\n\n'),
    )
  }
  if (recognition.length > 0) {
    sections.push(`Recognition and feedback\n${toEvidenceText(recognition)}`)
  }
  return sections.join('\n\n')
}
