'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import type { ActionResult, PRInput, PullRequest } from '@/types'

const revalidate = (weekId: string) => {
  revalidatePath('/')
  revalidatePath(`/weeks/${weekId}`)
}

export const createPullRequest = async (
  weekId: string,
  data: PRInput,
): Promise<ActionResult<PullRequest>> => {
  try {
    const pr = await prisma.pullRequest.create({ data: { ...data, weekId } })
    revalidate(weekId)
    return { success: true, data: pr }
  } catch (error) {
    console.error('[createPullRequest]', error)
    return { success: false, error: 'Failed to create pull request.' }
  }
}

export const updatePullRequest = async (
  id: string,
  weekId: string,
  data: Partial<PRInput>,
): Promise<ActionResult<PullRequest>> => {
  try {
    const pr = await prisma.pullRequest.update({ where: { id }, data })
    revalidate(weekId)
    return { success: true, data: pr }
  } catch (error) {
    console.error('[updatePullRequest]', error)
    return { success: false, error: 'Failed to update pull request.' }
  }
}

export const deletePullRequest = async (id: string, weekId: string): Promise<ActionResult> => {
  try {
    await prisma.pullRequest.delete({ where: { id } })
    revalidate(weekId)
    return { success: true, data: undefined }
  } catch {
    return { success: false, error: 'Failed to delete pull request.' }
  }
}
