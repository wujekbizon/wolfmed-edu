import 'server-only'

import { and, eq, sql } from 'drizzle-orm'
import { db } from '@/server/db/index'
import { materials, userLimits } from '@/server/db/schema'
import { UNINDEXED_STATUS } from '@/constants/materialPreparation'
import type { MaterialsSchemaType } from '@/types/materialsTypes'

export async function saveUploadedMaterial(userId: string, material: MaterialsSchemaType, isPremium: boolean) {
  return db.transaction(async (tx) => {
    const [created] = await tx.insert(materials).values({
      ...material,
      userId,
      ...(isPremium ? {} : { indexStatus: UNINDEXED_STATUS }),
    }).onConflictDoNothing({ target: materials.key }).returning({ id: materials.id })

    if (!created) {
      const [existing] = await tx.select({ id: materials.id }).from(materials)
        .where(and(eq(materials.key, material.key), eq(materials.userId, userId))).limit(1)
      if (!existing) throw new Error('Materiał jest niedostępny.')
      return { id: existing.id, created: false }
    }

    await tx.insert(userLimits).values({ userId }).onConflictDoNothing({ target: userLimits.userId })
    const nextUsage = sql`${userLimits.storageUsed} + ${material.size}`
    const [charged] = await tx.update(userLimits).set({
      storageUsed: nextUsage,
      updatedAt: new Date(),
    }).where(and(eq(userLimits.userId, userId), sql`${nextUsage} <= ${userLimits.storageLimit}`))
      .returning({ userId: userLimits.userId })

    if (!charged) throw new Error('Przekroczono limit miejsca. Usuń niektóre pliki, aby zwolnić miejsce.')
    return { id: created.id, created: true }
  })
}
