import assert from 'node:assert/strict'
import { materials, userLimits } from '@/server/db/schema'
import type { MaterialsSchemaType } from '@/types/materialsTypes'

export function createMaterialUploadDb(materialId: string) {
  const saved = new Map<string, MaterialsSchemaType & { userId: string }>()
  let quotaCharges = 0

  const tx = {
    insert(table: unknown) {
      return {
        values(value: MaterialsSchemaType & { userId: string }) {
          return {
            onConflictDoNothing({ target }: { target: unknown }) {
              if (table === userLimits) {
                assert.equal(target, userLimits.userId)
                return Promise.resolve()
              }
              assert.equal(table, materials)
              assert.equal(target, materials.key)
              return {
                async returning() {
                  if (saved.has(value.key)) return []
                  saved.set(value.key, value)
                  return [{ id: materialId }]
                },
              }
            },
          }
        },
      }
    },
    select() {
      return {
        from: () => ({
          where: () => ({ limit: async () => saved.size ? [{ id: materialId }] : [] }),
        }),
      }
    },
    update(table: unknown) {
      assert.equal(table, userLimits)
      return {
        set: () => ({
          where: () => ({
            async returning() {
              quotaCharges++
              return [{}]
            },
          }),
        }),
      }
    },
  }

  return { saved, quotaCharges: () => quotaCharges, db: { transaction: (work: (transaction: typeof tx) => unknown) => work(tx) } }
}
