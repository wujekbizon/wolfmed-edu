import type { z } from 'zod'
import type { EssayTextResponse } from '@/server/schema'
import { hasEssayCaseEvidence } from '@/helpers/hasEssayCaseEvidence'
import type { EssayPreparedCarePlan } from '@/types/essayFormTypes'
import type { EssayDocumentSection } from '@/types/essayTypes'

export function prepareEssaySections(
  sections: z.output<typeof EssayTextResponse>['sections'],
  caseRecords: string[],
  problemLabel: string,
  multiplePatients: boolean,
  careInForm: boolean,
) {
  const careIntroduction: EssayDocumentSection[] = []
  const carePlans: EssayPreparedCarePlan[] = []
  const body = sections.flatMap<EssayDocumentSection>((section) => {
    const intro: EssayDocumentSection = {
      title: section.title,
      paragraphs: section.paragraphs,
      tables: section.tables?.map((rows) => {
        const width = Math.max(...rows.map((row) => row.length))
        return rows.map((row) => Array.from({ length: width }, (_, index) => row[index] ?? ''))
      }) ?? [],
    }
    const plans = (section.carePlans ?? []).map((plan, index): EssayPreparedCarePlan => {
      const prefix = multiplePatients ? `Pacjent ${plan.patient} · ` : ''
      const completedEvidence = [plan.completedInterventionsEvidence, plan.completedInterventions]
        .find((excerpt) => hasEssayCaseEvidence(excerpt, caseRecords))
      return {
        ...plan,
        title: prefix + (plan.title || `${problemLabel} ${index + 1}`),
        completedInterventions: completedEvidence ?? '',
        evaluation: plan.evaluation && hasEssayCaseEvidence(plan.evaluationEvidence, caseRecords)
          ? plan.evaluation
          : 'Brak udokumentowanych danych do oceny.',
      }
    })
    carePlans.push(...plans)
    if (careInForm && plans.length) {
      careIntroduction.push(intro)
      return []
    }
    return [intro, ...plans.map((plan): EssayDocumentSection => ({
      title: plan.title,
      headingLevel: 'h3',
      paragraphs: [
        `${problemLabel}: ${plan.diagnosis}`,
        `Cel opieki: ${plan.goal}`,
        `Planowane interwencje: ${plan.plannedInterventions}`,
        ...(plan.completedInterventions ? [`Zrealizowane interwencje: ${plan.completedInterventions}`] : []),
        `Wynik opieki: ${plan.evaluation}`,
      ],
    }))]
  })
  return { body, carePlans, careIntroduction }
}
