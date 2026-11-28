import 'server-only'

import { and, sql } from 'drizzle-orm'
import { db } from '@/server/db/index'
import { openQuestions } from '@/server/db/schema'

export function countOpenQuestions(course: string, category: string) {
  return db.$count(openQuestions, and(
    sql`${openQuestions.meta}->>'course' = ${course}`,
    sql`${openQuestions.meta}->>'category' = ${category}`,
  ))
}
