import { EXTRACTABLE_MIME_TYPES } from '@/constants/materialPreparation'

export function isExtractableMaterial(mimeType: string): boolean {
  return EXTRACTABLE_MIME_TYPES.some((type) => type === mimeType)
}
