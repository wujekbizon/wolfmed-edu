export function hasEssayCaseEvidence(excerpt: string | undefined, records: string[]): boolean {
  const normalized = excerpt?.normalize('NFC').replace(/\s+/g, ' ').trim()
  return Boolean(normalized && records.some((record) => record.includes(normalized)))
}
