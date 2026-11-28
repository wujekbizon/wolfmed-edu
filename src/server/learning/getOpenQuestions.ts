import 'server-only'

import { and, asc, sql } from 'drizzle-orm'
import { db } from '@/server/db/index'
import { openQuestions } from '@/server/db/schema'

export function getOpenQuestions(course: string, category: string) {
  return db
    .select({ id: openQuestions.id, meta: openQuestions.meta, data: openQuestions.data })
    .from(openQuestions)
    .where(and(
      sql`${openQuestions.meta}->>'course' = ${course}`,
      sql`${openQuestions.meta}->>'category' = ${category}`,
    ))
    .orderBy(asc(sql`(${openQuestions.meta}->>'number')::integer`))
}
