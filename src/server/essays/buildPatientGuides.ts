import 'server-only'
import { createHash } from 'node:crypto'
import patientGuide from '@/content/essay/patientGuide.json'
import type { EssayBrief, EssayDocumentSection } from '@/types/essayTypes'

export function buildPatientGuides(userId: string, brief: EssayBrief): EssayDocumentSection[] {
  if (brief.kind !== 'samoksztalcenie' || !brief.patientCount || !brief.patientGuide || brief.patientGuide === 'none') return []
  const example = brief.patientGuide === 'example'
  const offset = createHash('sha256').update(JSON.stringify([userId, brief.course, brief.topic])).digest().readUInt32BE(0)

  return Array.from({ length: brief.patientCount }, (_, index) => {
    const values: Readonly<Record<string, string | undefined>> = example
      ? patientGuide.examples[(offset + index) % patientGuide.examples.length] ?? {}
      : {}
    return {
      title: `Przewodnik do gromadzenia danych o pacjencie ${index + 1}`,
      paragraphs: example ? ['Dane fikcyjne do celów dydaktycznych.'] : [],
      tables: patientGuide.sections.map(({ title, fields }) => [
        [title, 'Dane'],
        ...fields.map((field) => [field, values[field] ?? '']),
      ]),
    }
  })
}
