import type { EssayMaterial } from '@/types/essayTypes'

export async function fetchEssayMaterialStatuses(userId: string, materialIds: string[], signal?: AbortSignal): Promise<EssayMaterial[]> {
  const params = new URLSearchParams({ userId })
  for (const id of materialIds) params.append('materialId', id)

  const response = await fetch(`/api/essay/material-status?${params}`, {
    cache: 'no-store', credentials: 'same-origin', ...(signal ? { signal } : {}),
  })
  if (!response.ok) throw new Error('Nie udało się odświeżyć stanu materiałów.')
  return response.json()
}
