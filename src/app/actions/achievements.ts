'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import type { ActionResult, AchievementInput, Achievement, AchievementWithWeek } from '@/types'

const revalidate = (weekId: string) => {
  revalidatePath('/')
  revalidatePath(`/weeks/${weekId}`)
  revalidatePath('/review')
}

export async function createAchievement(
  weekId: string,
  data: AchievementInput,
): Promise<ActionResult<Achievement>> {
  try {
    const { companyValues, isHighlight, ...rest } = data
    const achievement = await prisma.achievement.create({
      data: {
        ...rest,
        weekId,
        isHighlight: isHighlight ?? false,
        companyValues: companyValues ?? [],
      },
    })
    revalidate(weekId)
    return { success: true, data: achievement as Achievement }
  } catch (error) {
    console.error('createAchievement error:', error)
    return { success: false, error: 'Failed to create achievement.' }
  }
}

export async function updateAchievement(
  id: string,
  weekId: string,
  data: Partial<AchievementInput>,
): Promise<ActionResult<Achievement>> {
  try {
    const { companyValues, isHighlight, ...rest } = data
    const achievement = await prisma.achievement.update({
      where: { id },
      data: {
        ...rest,
        ...(isHighlight !== undefined && { isHighlight }),
        ...(companyValues !== undefined && { companyValues: { set: companyValues } }),
      },
    })
    revalidate(weekId)
    return { success: true, data: achievement as Achievement }
  } catch (error) {
    console.error('updateAchievement error:', error)
    return { success: false, error: 'Failed to update achievement.' }
  }
}

export async function deleteAchievement(id: string, weekId: string): Promise<ActionResult> {
  try {
    await prisma.achievement.delete({ where: { id } })
    revalidate(weekId)
    return { success: true, data: undefined }
  } catch {
    return { success: false, error: 'Failed to delete achievement.' }
  }
}

export async function getAchievementsForReview(
  from: Date,
  to: Date,
): Promise<AchievementWithWeek[]> {
  const results = await prisma.achievement.findMany({
    where: {
      week: {
        weekStart: { gte: from, lte: to },
      },
    },
    include: {
      week: { select: { id: true, weekStart: true, aiReviewSummary: true } },
      initiative: { select: { id: true, title: true } },
    },
    orderBy: { week: { weekStart: 'desc' } },
  })
  return results.map((achievement) => ({ ...achievement, companyValues: achievement.companyValues ?? [], isHighlight: achievement.isHighlight ?? false }))
}
