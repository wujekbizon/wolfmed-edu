'use server'

import { getEssayMaterialSummaries } from '@/server/essays/getEssayMaterialSummaries'
import { getEssayNoteSummaries } from '@/server/essays/getEssayNoteSummaries'
import { requireEssayAccess } from '@/server/essays/requireEssayAccess'
import { EssaySourceSelectionSchema } from '@/server/schema'
import type { ExplicitSourceSelection } from '@/types/retrievalTypes'

export async function getEssaySourcesAction(expectedUserId: string, selection?: ExplicitSourceSelection) {
  const userId = await requireEssayAccess()
  if (expectedUserId !== userId) throw new Error('Konto się zmieniło. Odśwież stronę.')
  const selected = selection ? EssaySourceSelectionSchema.parse(selection) : undefined
  const [materials, notes] = await Promise.all([
    getEssayMaterialSummaries(userId, selected?.materialIds),
    getEssayNoteSummaries(userId, selected?.noteIds),
  ])
  return { materials, notes }
}
