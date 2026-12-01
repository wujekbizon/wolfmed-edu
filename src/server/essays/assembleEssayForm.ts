import type { EssayDocumentSection } from '@/types/essayTypes'
import type { EssayFormTemplate, EssayPreparedCarePlan } from '@/types/essayFormTypes'

const missingData = 'Brak danych'

export function assembleEssayForm(
  form: EssayFormTemplate,
  answers: Record<string, string> | undefined,
  tableAnswers: Record<string, string[][]> | undefined,
  carePlans: EssayPreparedCarePlan[],
  careIntroduction: EssayDocumentSection[],
): { sections: EssayDocumentSection[]; gaps: string[] } {
  const fields = new Map(form.fields.map((field) => [field.id, field]))
  const repeatTables = new Map(form.repeatTables.map((table) => [table.id, table]))
  const fieldValues = new Map<string, string>()
  for (const field of form.fields) {
    const answer = answers?.[field.id]?.trim()
    if (field.privateField || !answer) continue
    const choices = field.multiple ? answer.split(';').map((item) => item.trim()) : [answer]
    if (field.options?.length && choices.some((choice) => !field.options?.includes(choice))) continue
    fieldValues.set(field.id, answer)
  }
  if (form.blocks.some(({ kind }) => kind === 'care') && !carePlans.length) {
    return {
      sections: [],
      gaps: [`Nie uzupełniono poprawnie formularza „${form.title}”. Brakuje wymaganego planu opieki.`],
    }
  }

  const value = (id: string) => fields.get(id)?.privateField ? '' : fieldValues.get(id) ?? missingData
  const sections: EssayDocumentSection[] = [{ title: form.title, paragraphs: [] }]
  for (const block of form.blocks) {
    switch (block.kind) {
      case 'heading':
        sections.push({ title: block.text, headingLevel: 'h3', paragraphs: [] })
        break
      case 'fields':
        sections.push({
          title: '',
          paragraphs: [],
          tables: [[['Pole', 'Dane'], ...block.ids.map((id) => [fields.get(id)!.label, value(id)])]],
        })
        break
      case 'table':
        sections.push({
          title: '',
          paragraphs: [],
          tables: [block.rows.map((row) => row.map((cell) => typeof cell === 'string' ? cell : value(cell.fieldId)))],
          tablesWithoutHeader: !block.hasHeader,
        })
        break
      case 'choices':
        sections.push({
          title: '',
          paragraphs: [],
          tables: [[block.headers, ...block.ids.map((id) => {
            const answer = value(id)
            const label = fields.get(id)!.label
            return [answer === missingData ? `${label} · ${missingData}` : label,
              ...block.headers.slice(1).map((option) => option === answer ? 'X' : '')]
          })]],
        })
        break
      case 'repeat': {
        const { headers } = repeatTables.get(block.id)!
        const rows = (tableAnswers?.[block.id] ?? []).filter((row) => row.length === headers.length)
        const values = rows.length ? rows : [headers.map(() => '')]
        sections.push({
          title: '',
          paragraphs: [],
          tables: [[headers, ...values.map((row) => row.map((cell, index) =>
            cell.trim() || (/^uwagi$/iu.test(headers[index]!.trim()) ? '' : missingData)))]],
        })
        break
      }
      case 'care':
        sections.push(...(careIntroduction.length ? careIntroduction : [{ title: 'Diagnozy i plan opieki', paragraphs: [] }]))
        for (const plan of carePlans) {
          const values = [plan.diagnosis, plan.goal, plan.plannedInterventions,
            plan.completedInterventions || missingData, plan.evaluation]
          sections.push({
            title: plan.title,
            headingLevel: 'h3',
            paragraphs: [],
            tables: [block.labels.map((label, index) => [label, values[index]!])],
            tablesWithoutHeader: true,
          })
        }
        break
    }
  }
  return { sections, gaps: [] }
}
