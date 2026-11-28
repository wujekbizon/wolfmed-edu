'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { fromErrorToFormState, toFormState } from '@/helpers/toFormState'
import { parseLexicalContent } from '@/helpers/safeJsonParse'
import { validateEssayNode } from '@/helpers/validateEssayNode'
import { rateLimitFormState } from '@/helpers/rateLimitFormState'
import { UpdateWrittenWorkSchema, WrittenWorkIdSchema } from '@/server/schema'
import { deleteWrittenWork, updateWrittenWork } from '@/server/essays/writtenWorkQueries'
import { WRITTEN_WORKS_URL } from '@/constants/essay'
import type { FormState } from '@/types/actionTypes'

export async function updateWrittenWorkAction(_state: FormState, data: FormData): Promise<FormState> {
  const { userId } = await auth()
  if (!userId) return toFormState('ERROR', 'Zaloguj się ponownie.')

  const input = UpdateWrittenWorkSchema.safeParse(Object.fromEntries(data))
  if (!input.success) return fromErrorToFormState(input.error)

  const { id, title, content } = input.data
  const parsed = parseLexicalContent(content)
  if (!parsed.success) return toFormState('ERROR', 'Nieprawidłowa treść pracy.')
  try {
    const root = validateEssayNode((parsed.content as { root: unknown }).root)
    if (root.type !== 'root' || !root.children) return toFormState('ERROR', 'Nieprawidłowa treść pracy.')
  } catch (error) {
    return fromErrorToFormState(error)
  }

  const limited = await rateLimitFormState(userId, 'essay:library')
  if (limited) return limited

  try {
    const work = await updateWrittenWork(userId, id, title, (parsed.content as { root: unknown }).root)
    if (!work) return toFormState('ERROR', 'Praca jest niedostępna.')
    revalidatePath('/panel/nauka')
    return toFormState('SUCCESS', 'Zapisano zmiany.')
  } catch {
    return toFormState('ERROR', 'Nie udało się zapisać zmian.')
  }
}

export async function deleteWrittenWorkAction(_state: FormState, data: FormData): Promise<FormState> {
  const { userId } = await auth()
  if (!userId) return toFormState('ERROR', 'Zaloguj się ponownie.')

  const input = WrittenWorkIdSchema.safeParse(data.get('id'))
  if (!input.success) return toFormState('ERROR', 'Nieprawidłowy identyfikator pracy.')

  const limited = await rateLimitFormState(userId, 'essay:library')
  if (limited) return limited

  try {
    const work = await deleteWrittenWork(userId, input.data)
    if (!work) return toFormState('ERROR', 'Praca jest niedostępna.')
    revalidatePath('/panel/nauka')
  } catch {
    return toFormState('ERROR', 'Nie udało się usunąć pracy.')
  }
  redirect(WRITTEN_WORKS_URL)
}
