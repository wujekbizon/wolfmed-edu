import type { ReactNode } from 'react'

export type OpenQuestionMeta = {
  course: string
  category: string
  number: number
  topics: string[]
}

export type OpenQuestionData = {
  question: string
  sections: { heading: string; bullets: string[] }[]
  sources: string[]
}

export type OpenQuestion = {
  id: string
  meta: OpenQuestionMeta
  data: OpenQuestionData
}

export type OpenQuestionsBrowserProps = {
  category: string
  revision: string
  questions: OpenQuestion[]
}

export type OpenQuestionReaderProps = {
  item: OpenQuestion
  onBack: () => void
}

export type LearningCategoryTabsProps = {
  title: string
  tests: ReactNode
  openQuestions: ReactNode
}
