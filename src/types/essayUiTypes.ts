import type { EssayBrief, EssayCover, EssayDraft, EssayMaterial, EssayNote, EssaySection, EssayLexicalNode } from './essayTypes'
import type { FormState } from './actionTypes'
import type { Cell } from './cellTypes'
import type { SourceRef } from './retrievalTypes'
import type { ReactNode } from 'react'

type EssayGenerationFormProps = {
  draft: EssayDraft
  input: string
  state: FormState
  action: (data: FormData) => void
  pending: boolean
}
export type EssayFieldProps = {
  brief: EssayBrief
  onChange: (brief: EssayBrief) => void
  state: FormState
  disabled: boolean
  id: string
}
export type EssayPlanFormProps = EssayGenerationFormProps & {
  onChange: (sections: EssaySection[]) => void
  onBack: () => void
}

export type EssayCellProps = { cell: Cell }
export type EssayBriefFormProps = EssayGenerationFormProps & {
  attachments: ReactNode
  visible: boolean
  onChange: (brief: EssayBrief) => void
  onPlan: () => void
}
export type EssaySourcesProps = { sources: SourceRef[] }
export type EssayDownloadProps = { topic: string; editorContent: string; sources: SourceRef[]; cover?: EssayCover | undefined }
export type WrittenWorkEditorProps = { id: string; initialTitle: string; initialContent: string; sources: SourceRef[]; cover?: EssayCover | undefined }
export type DeleteWrittenWorkProps = { id: string; title?: string; disabled?: boolean; iconOnly?: boolean }
export type EssayPdfNodeProps = { node: EssayLexicalNode; inTable?: boolean }
export type EssayPdfDocumentProps = { topic: string; root: EssayLexicalNode; sources: SourceRef[]; cover?: EssayCover | undefined; fontFamily: string }
export type EssayPdfCoverProps = { topic: string; cover: EssayCover; fontFamily: string }

export type EssayMaterialsProps = {
  visible: boolean
  brief: EssayBrief
  onChange: (brief: EssayBrief) => void
}
export type EssayAttachmentsProps = {
  files: File[]
  onChange: (files: File[]) => void
  selectedForm: File | null
  onSelectForm: (file: File | null) => void
  disabled: boolean
}
export type EssaySectionRowProps = {
  section: EssaySection
  index: number
  count: number
  onChange: (section: EssaySection) => void
  onMove: (offset: number) => void
  onRemove: () => void
  disabled: boolean
}
export type EssayMaterialRowProps = {
  material: EssayMaterial
  course: string
  selected: boolean
  disabled: boolean
  onToggle: () => void
}
export type EssayDocumentProps = { draft: EssayDraft; onChange: (content: string) => void }

export type EssayNoteRowProps = {
  note: EssayNote
  selected: boolean
  disabled: boolean
  onToggle: () => void
}
