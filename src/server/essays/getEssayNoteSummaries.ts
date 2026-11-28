import 'server-only'
import { and, desc, eq, inArray } from 'drizzle-orm'
import { db } from '@/server/db/index'
import { notes } from '@/server/db/schema'

export async function getEssayNoteSummaries(userId: string, ids?: string[]) {
  if (ids?.length === 0) return []
  return db.select({ id: notes.id, title: notes.title }).from(notes).where(and(
    eq(notes.userId, userId),
    ids ? inArray(notes.id, ids) : undefined,
  )).orderBy(desc(notes.createdAt))
}
