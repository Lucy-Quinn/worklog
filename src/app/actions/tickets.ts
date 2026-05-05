'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import type { ActionResult, TicketInput, Ticket } from '@/types'

function revalidate(weekId: string) {
  revalidatePath('/')
  revalidatePath(`/weeks/${weekId}`)
}

export async function createTicket(
  weekId: string,
  data: TicketInput,
): Promise<ActionResult<Ticket>> {
  try {
    const ticket = await prisma.ticket.create({ data: { ...data, weekId } })
    revalidate(weekId)
    return { success: true, data: ticket }
  } catch {
    return { success: false, error: 'Failed to create ticket.' }
  }
}

export async function updateTicket(
  id: string,
  weekId: string,
  data: Partial<TicketInput>,
): Promise<ActionResult<Ticket>> {
  try {
    const ticket = await prisma.ticket.update({ where: { id }, data })
    revalidate(weekId)
    return { success: true, data: ticket }
  } catch {
    return { success: false, error: 'Failed to update ticket.' }
  }
}

export async function deleteTicket(id: string, weekId: string): Promise<ActionResult> {
  try {
    await prisma.ticket.delete({ where: { id } })
    revalidate(weekId)
    return { success: true, data: undefined }
  } catch {
    return { success: false, error: 'Failed to delete ticket.' }
  }
}
