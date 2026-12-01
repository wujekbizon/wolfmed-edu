import type { SourceRef } from './retrievalTypes'

export type EssayCourse = 'pielegniarstwo' | 'opiekun-medyczny'
export type WrittenWorkSummary = { id: string; title: string; course: string; kind: string; updatedAt: Date }
export type EssayStep = 'brief' | 'text'
export type EssayBrief = {
  course: string
  kind: string
  topic: string
  requirements: string
  additional: string
  materialIds: string[]
  noteIds?: string[]
}
export type EssayTable = string[][]
export type EssayCover = Partial<Record<'institution' | 'faculty' | 'course' | 'author' | 'supervisor', string | undefined>>
export type EssayDocumentSection = { title: string; paragraphs: string[]; tables?: EssayTable[]; headingLevel?: 'h3'; tablesWithoutHeader?: boolean }
export type EssayDraft = {
  schemaVersion: 1
  brief: EssayBrief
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
