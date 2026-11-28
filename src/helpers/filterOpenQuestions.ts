import { matchesSearchTerms } from '@/helpers/matchesSearchTerms'
import type { OpenQuestion } from '@/types/openQuestionTypes'

export function filterOpenQuestions(questions: OpenQuestion[], search: string, topic: string) {
  return questions.filter(({ meta, data }) =>
    (!topic || meta.topics.includes(topic)) &&
    matchesSearchTerms([
      String(meta.number),
      data.question,
      ...data.sections.flatMap(({ heading, bullets, paragraphs }) => [heading, ...(paragraphs ?? bullets)]),
    ], search))
}
