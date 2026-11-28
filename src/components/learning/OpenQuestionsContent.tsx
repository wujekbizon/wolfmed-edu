import { createHash } from 'node:crypto'
import { getOpenQuestions } from '@/server/learning/getOpenQuestions'
import OpenQuestionsBrowser from './OpenQuestionsBrowser'

export default async function OpenQuestionsContent({ course, category }: { course: string; category: string }) {
  const questions = await getOpenQuestions(course, category)
  const revision = createHash('sha256').update(JSON.stringify(questions)).digest('hex')
  return <OpenQuestionsBrowser key={category} category={category} revision={revision} questions={questions} />
}
