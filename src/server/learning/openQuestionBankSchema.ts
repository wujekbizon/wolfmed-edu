import { z } from 'zod'

const nonEmptyText = z.string().trim().min(1)
const answerSectionSchema = z.union([
  z.strictObject({ heading: nonEmptyText, bullets: z.array(nonEmptyText).min(1) }),
  z.strictObject({ heading: nonEmptyText, paragraphs: z.array(nonEmptyText).min(1) }),
])

export const openQuestionBankSchema = z.object({
  course: nonEmptyText,
  category: nonEmptyText,
  questions: z.array(z.object({
    number: z.number().int().positive().max(2_147_483_647),
    topics: z.array(nonEmptyText).min(1),
    question: nonEmptyText,
    sections: z.array(answerSectionSchema).min(1),
    sources: z.array(nonEmptyText),
  })).min(1),
})
