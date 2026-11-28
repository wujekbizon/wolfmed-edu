import type { EssayDiagnosisRange } from '@/types/essayFormTypes'

export function getEssayDiagnosisRange(requirements: string, materials: string[]): EssayDiagnosisRange | undefined {
  const range = /(?:^|\n)\s*(?:liczba\s+)?diagnoz(?:y)?(?:\s+pielęgniarskich)?\s*[:–—-]\s*(\d{1,2})(?:\s*(?:[-–—]|do)\s*(\d{1,2}))?|\b(?:od\s+)?(\d{1,2})(?:\s*(?:[-–—]|do)\s*(\d{1,2}))?\s+diagnoz(?:y)?(?:\s+pielęgniarsk\p{L}+)?\b/iu
  for (const text of [requirements, ...materials]) {
    const match = range.exec(text)
    if (!match) continue
    const min = Number(match[1] ?? match[3])
    const max = Number(match[2] ?? match[4] ?? min)
    if (min > 0 && max >= min) return { min, max }
  }
}
