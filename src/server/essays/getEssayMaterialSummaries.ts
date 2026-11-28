import 'server-only'
import { and, desc, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/server/db/index'
import { materials } from '@/server/db/schema'
import { EXTRACTABLE_MIME_TYPES, MATERIAL_PREPARATION_RETRY_MINUTES } from '@/constants/materialPreparation'

export async function getEssayMaterialSummaries(userId: string, ids?: string[]) {
  if (ids?.length === 0) return []
  return db.select({
    id: materials.id, title: materials.title, type: materials.type, url: materials.url,
    indexStatus: materials.indexStatus,
    ready: sql<boolean>`coalesce(length(trim(${materials.extractedText})) > 0, false)`,
    retryable: sql<boolean>`${materials.indexStatus} <> 'pending' or coalesce(${materials.indexedAt}, ${materials.createdAt}) < now() - make_interval(mins => ${MATERIAL_PREPARATION_RETRY_MINUTES})`,
  }).from(materials).where(and(
    eq(materials.userId, userId),
    inArray(materials.type, EXTRACTABLE_MIME_TYPES),
    ids ? inArray(materials.id, ids) : undefined,
  )).orderBy(desc(materials.createdAt))
}
