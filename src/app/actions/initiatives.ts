'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { isEndBeforeStart } from '@/lib/utils'
import type { ActionResult, Initiative, InitiativeInput } from '@/types'

const revalidate = (id?: string) => {
  revalidatePath('/initiatives')
  if (id) revalidatePath(`/initiatives/${id}`)
}

export const createInitiative = async (data: InitiativeInput): Promise<ActionResult<Initiative>> => {
  try {
    if (isEndBeforeStart(data.startedAt, data.completedAt)) {
      return { success: false, error: 'The completed date cannot be before the start date.' }
    }
    const initiative = await prisma.initiative.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        category: data.category ?? undefined,
        startedAt: data.startedAt,
        completedAt: data.completedAt !== undefined
          ? data.completedAt
          : (data.status === 'COMPLETED' ? new Date() : undefined),
      },
    })
    revalidate()
    return { success: true, data: initiative }
  } catch (error) {
    console.error('[createInitiative]', error)
    return { success: false, error: 'Failed to create initiative.' }
  }
}

export const updateInitiative = async (
  id: string,
  data: Partial<InitiativeInput>,
): Promise<ActionResult<Initiative>> => {
  try {
    const existing = await prisma.initiative.findUnique({ where: { id } })
    if (!existing) return { success: false, error: 'Initiative not found.' }

    let completedAt: Date | null | undefined = data.completedAt
    if (completedAt === undefined) {
      if (data.status === 'COMPLETED' && existing.status !== 'COMPLETED') {
        completedAt = new Date()
      } else if (data.status === 'ACTIVE' && existing.status === 'COMPLETED') {
        completedAt = null
      }
    }

    const effectiveStart = data.startedAt ?? existing.startedAt
    const effectiveEnd = completedAt === undefined ? existing.completedAt : completedAt
    if (isEndBeforeStart(effectiveStart, effectiveEnd)) {
      return { success: false, error: 'The completed date cannot be before the start date.' }
    }

    const initiative = await prisma.initiative.update({
      where: { id },
      data: { ...data, completedAt },
    })
    revalidate(id)
    return { success: true, data: initiative }
  } catch (error) {
    console.error('[updateInitiative]', error)
    return { success: false, error: 'Failed to update initiative.' }
  }
}

export const deleteInitiative = async (id: string): Promise<ActionResult> => {
  try {
    await prisma.initiative.delete({ where: { id } })
    revalidate()
    return { success: true, data: undefined }
  } catch (error) {
    console.error('[deleteInitiative]', error)
    return { success: false, error: 'Failed to delete initiative.' }
  }
}
