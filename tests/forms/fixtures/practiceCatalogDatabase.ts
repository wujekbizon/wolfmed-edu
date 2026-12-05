import assert from 'node:assert/strict'
import type { SQL } from 'drizzle-orm'
import { PgDialect } from 'drizzle-orm/pg-core'
import { learningPracticeEvents, learningPracticeItems, learningPracticeSessions, tests } from '@/server/db/schema'
import type { Test } from '@/types/dataTypes'
import type { PracticeSession } from '@/types/learningPracticeServerTypes'

type SavedItem = typeof learningPracticeItems.$inferInsert
type SavedEvent = typeof learningPracticeEvents.$inferInsert

export function practiceCatalogDatabase(session: PracticeSession, item: SavedItem, event: SavedEvent, bank: Test[]) {
  const dialect = new PgDialect()
  let state = structuredClone({ session, items: [item], events: [event], writes: 0 })

  return {
    snapshot: () => structuredClone(state),
    async transaction<T>(run: (tx: ReturnType<typeof createTransaction>) => Promise<T>) {
      const pending = structuredClone(state)
      const result = await run(createTransaction(pending))
      state = pending
      return result
    },
  }

  function createTransaction(pending: typeof state) {
    return {
      select: () => ({ from: (table: unknown) => ({ where: (where: SQL) => {
        const { params } = dialect.sqlToQuery(where)
        const read = () => {
          if (table === tests) return bank.filter(question => params.includes(question.id))
          if (table === learningPracticeSessions) {
            assert.ok(params.includes(session.userId) && params.includes(session.category))
            return [pending.session]
          }
          assert.ok(params.includes(session.id))
          if (table === learningPracticeItems) {
            return pending.items.filter(saved => params.length === 1 || params.includes(saved.questionId))
          }
          assert.equal(table, learningPracticeEvents)
          return pending.events.filter(saved => params.length === 1 || params.includes(saved.eventId))
            .sort((a, b) => b.ordinal - a.ordinal)
        }
        const query = {
          orderBy: () => query,
          limit: (limit: number) => ({
            then: (resolve: (rows: unknown[]) => unknown) => resolve(structuredClone(read().slice(0, limit))),
            for: (lock: string) => {
              assert.equal(lock, 'share')
              return structuredClone(read().slice(0, limit))
            },
          }),
          for: (lock: string) => {
            assert.equal(lock, 'update')
            assert.ok(params.includes(session.id))
            return structuredClone(read())
          },
          then: (resolve: (rows: unknown[]) => unknown) => resolve(structuredClone(read())),
        }
        return query
      } }) }),
      execute: async () => ({ rows: [{ id: item.questionId, revision: item.item.revision }] }),
      update: (table: unknown) => ({ set: (fields: Partial<PracticeSession>) => ({ where: (where: SQL) => {
        assert.equal(table, learningPracticeSessions)
        assert.deepEqual(dialect.sqlToQuery(where).params, [session.id])
        Object.assign(pending.session, structuredClone(fields))
        pending.writes++
      } }) }),
      insert: (table: unknown) => ({ values: (row: SavedItem | SavedEvent) => {
        assert.equal(row.sessionId, session.id)
        if ('item' in row) {
          assert.equal(table, learningPracticeItems)
          return { onConflictDoUpdate: () => {
            pending.items = [...pending.items.filter(saved => saved.questionId !== row.questionId), structuredClone(row)]
            pending.writes++
          } }
        }
        assert.equal(table, learningPracticeEvents)
        assert.ok(!pending.events.some(saved => saved.eventId === row.eventId || saved.ordinal === row.ordinal))
        pending.events.push(structuredClone(row))
        pending.writes++
      } }),
    }
  }
}
