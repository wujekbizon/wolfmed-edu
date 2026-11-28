import type { EssayDraft } from '@/types/essayTypes'

export const WRITTEN_WORKS_URL = '/panel/nauka?tab=library&library=works'
export const WRITTEN_WORK_PREVIEW_URL = `${WRITTEN_WORKS_URL}&work=`

export const ESSAY_COURSES = [
  { value: 'pielegniarstwo', label: 'Pielęgniarstwo' },
  { value: 'opiekun-medyczny', label: 'Opiekun medyczny' },
] as const
export const ESSAY_KINDS = [
  { value: 'samoksztalcenie', label: 'Praca samokształceniowa' },
  { value: 'referat', label: 'Referat' },
]
export const ESSAY_DEFAULT_PLAN_TITLES = {
  samoksztalcenie: ['Cel pracy', 'Rozwinięcie', 'Wnioski'],
  referat: ['Wstęp', 'Rozwinięcie', 'Podsumowanie'],
} as const
export const ESSAY_PATIENT_COUNTS = [1, 2, 3, 4] as const
export const ESSAY_GUIDE_MODES = ['none', 'blank', 'example'] as const
export const ESSAY_TABS = [
  { id: 'brief', label: 'Wymagania' },
  { id: 'plan', label: 'Plan' },
  { id: 'text', label: 'Treść' },
] as const
export const ESSAY_MAX_WORDS = 3000
export const ESSAY_REQUIREMENTS_CHARS = 25_000
export const ESSAY_MAX_SOURCES = 10
export const ESSAY_MAX_SECTIONS = 8
export const ESSAY_CONTEXT_CHARS = 200_000
export const ESSAY_ATTACHMENT_FIELD = 'attachments'
export const ESSAY_FORM_ATTACHMENT_FIELD = 'formAttachmentIndex'
export const ESSAY_MAX_FORM_FIELDS = 160
export const ESSAY_ATTACHMENT_ACCEPT = '.pdf,.txt,.docx'
export const ESSAY_ATTACHMENT_MAX_FILES = 5
export const ESSAY_ATTACHMENT_MAX_BYTES = 1024 * 1024
export const ESSAY_DOCUMENT_CHARS = 250_000
export const ESSAY_PDF_BYTES = 1024 * 1024
export const ESSAY_TIMEOUT_MS = 150_000
export const ESSAY_MODEL = 'gemini-3.5-flash-lite'
export const ESSAY_OUTPUT_TOKENS = 16_000
export const ESSAY_MATERIAL_STALE_TIME = 30_000
export const ESSAY_MATERIAL_QUERY = 'essay-sources'
export const EMPTY_ESSAY: EssayDraft = {
  schemaVersion: 1,
  brief: { course: '', kind: 'samoksztalcenie', topic: '', requirements: '', additional: '', materialIds: [], noteIds: [] },
  sections: [], editorContent: '', documentId: '', documentTopic: '', sources: [], gaps: [],
}
