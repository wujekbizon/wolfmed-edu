import type { SourceRef } from './retrievalTypes'
import type { ESSAY_GUIDE_MODES } from '@/constants/essay'

export type EssayCourse = 'pielegniarstwo' | 'opiekun-medyczny'
export type WrittenWorkSummary = { id: string; title: string; course: string; kind: string; updatedAt: Date }
export type EssayStep = 'brief' | 'plan' | 'text'
export type EssayBrief = {
  course: string
  kind: string
  topic: string
  requirements: string
  additional: string
  materialIds: string[]
  noteIds?: string[]
  patientCount?: number | undefined
  patientGuide?: typeof ESSAY_GUIDE_MODES[number] | undefined
}
export type EssayTable = string[][]
export type EssayCover = Partial<Record<'institution' | 'faculty' | 'course' | 'author' | 'supervisor', string | undefined>>
export type EssayDocumentSection = { title: string; paragraphs: string[]; tables?: EssayTable[]; headingLevel?: 'h3'; tablesWithoutHeader?: boolean }
export type EssaySection = { id: string; title: string; description: string; words: number }
export type EssayDraft = {
  schemaVersion: 1
  brief: EssayBrief
  sections: EssaySection[]
  editorContent: string
  documentId: string
  savedInLibrary?: boolean | undefined
  documentTopic: string
  cover?: EssayCover | undefined
  sources: SourceRef[]
  gaps: string[]
}
export type EssayMaterial = {
  id: string
  title: string
  type: string
  url: string
  indexStatus: string
  ready: boolean
  retryable: boolean
}
export type EssayNote = { id: string; title: string }
export type EssayResources = { userId: string; courses: EssayCourse[] }
export type EssayLexicalNode = {
  type: string
  text?: string
  format?: number | string
  tag?: string
  url?: string
  listType?: string
  headerState?: number
  children?: EssayLexicalNode[]
}
