import AllTests from '@/components/AllTests'
import { getTestsByCategory } from '@/server/queries'
import { readPracticeSession } from '@/server/learning/readSession'
import { toLearningQuestionCardData } from '@/helpers/toLearningQuestionCardData'
import type { CategoryTestsContentProps } from '@/types/learningPracticeTypes'
import type { Test } from '@/types/dataTypes'

export default async function CategoryTestsContent({ category, userId, premium }: CategoryTestsContentProps) {
  const [tests, session] = await Promise.all([
    getTestsByCategory(category), readPracticeSession(userId, category),
  ])
  const questions = toLearningQuestionCardData(tests as Test[])
  return <AllTests key={`${userId}:${category}`} userId={userId} category={category}
    questions={questions} initialSession={session} premium={premium} />
}
