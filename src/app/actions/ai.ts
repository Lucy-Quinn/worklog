'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import type { ActionResult } from '@/types'

// Stub AI summary generation.
// Swap out the string construction below for a real LLM call (e.g. Anthropic SDK)
// when ready — the structure and save logic stays the same.
export async function generateAISummary(
  weekId: string,
): Promise<ActionResult<{ concise: string; review: string }>> {
  try {
    const week = await prisma.week.findUnique({
      where: { id: weekId },
      include: { pullRequests: true, tickets: true, achievements: true, notes: true },
    })

    if (!week) return { success: false, error: 'Week not found.' }

    const prCount = week.pullRequests.length
    const ticketCount = week.tickets.length
    const mergedCount = week.pullRequests.filter((pullRequest) => pullRequest.status === 'MERGED').length
    const categories = [...new Set(week.achievements.map((achievement) => achievement.category.toLowerCase().replace('_', ' ')))]
    const topAchievements = week.achievements.slice(0, 2).map((achievement) => achievement.title)

    const concise = [
      `This week covered ${prCount} pull request${prCount !== 1 ? 's' : ''} (${mergedCount} merged) and ${ticketCount} ticket${ticketCount !== 1 ? 's' : ''}.`,
      topAchievements.length > 0
        ? `Key highlights: ${topAchievements.join('; ')}.`
        : '',
    ]
      .filter(Boolean)
      .join(' ')

    const categoryText =
      categories.length > 0
        ? `Demonstrated strong ${categories.slice(0, 2).join(' and ')}.`
        : 'Consistent progress across commitments.'

    const review = [
      categoryText,
      `Delivered ${mergedCount} merged PR${mergedCount !== 1 ? 's' : ''} and progressed ${ticketCount} ticket${ticketCount !== 1 ? 's' : ''} this week.`,
      week.achievements.length > 0
        ? `Notable achievements include: ${week.achievements.map((achievement) => achievement.title).join('; ')}.`
        : '',
      'Continued to contribute reliably and add measurable value to the team.',
    ]
      .filter(Boolean)
      .join(' ')

    await prisma.week.update({
      where: { id: weekId },
      data: { aiConciseSummary: concise, aiReviewSummary: review },
    })

    revalidatePath(`/weeks/${weekId}`)
    revalidatePath('/review')

    return { success: true, data: { concise, review } }
  } catch {
    return { success: false, error: 'Failed to generate summary.' }
  }
}
