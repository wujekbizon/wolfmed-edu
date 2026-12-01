import 'server-only'

import { and, desc, eq, sql } from 'drizzle-orm'
import { db } from '@/server/db/index'
import { writtenWorks } from '@/server/db/schema'

export async function listWrittenWorks(userId: string) {
  return db.select({
    id: writtenWorks.id,
    title: writtenWorks.title,
    course: writtenWorks.course,
    kind: writtenWorks.kind,
    updatedAt: writtenWorks.updatedAt,
  }).from(writtenWorks)
    .where(eq(writtenWorks.userId, userId))
    .orderBy(desc(writtenWorks.updatedAt), desc(writtenWorks.id))
}

export async function getWrittenWork(userId: string, id: string) {
  const [work] = await db.select().from(writtenWorks)
    .where(and(eq(writtenWorks.id, id), eq(writtenWorks.userId, userId)))
  return work
}

export async function insertWrittenWork(work: typeof writtenWorks.$inferInsert) {
  await db.insert(writtenWorks).values(work)
}

export async function updateWrittenWork(userId: string, id: string, title: string, root: unknown) {
  const [work] = await db.update(writtenWorks)
    .set({ title, content: sql`${writtenWorks.content} || ${JSON.stringify({ root })}::jsonb`, updatedAt: new Date() })
    .where(and(eq(writtenWorks.id, id), eq(writtenWorks.userId, userId)))
    .returning({ id: writtenWorks.id })
  return work
}

export async function deleteWrittenWork(userId: string, id: string) {
  const [work] = await db.delete(writtenWorks)
    .where(and(eq(writtenWorks.id, id), eq(writtenWorks.userId, userId)))
    .returning({ id: writtenWorks.id })
  return work
}
