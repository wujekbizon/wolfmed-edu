import { EMPTY_ESSAY } from '@/constants/essay'
import type { EssayDraft } from '@/types/essayTypes'

export function parseEssayCellContent(content: string): EssayDraft | null {
  if (!content) return structuredClone(EMPTY_ESSAY)
  try {
    const value = JSON.parse(content) as EssayDraft
    const brief = value.brief
    if (value.schemaVersion !== 1 || !brief) return null
    if (![brief.course, brief.kind, brief.topic, brief.requirements, brief.additional,
      value.editorContent, value.documentId, value.documentTopic]
      .every((entry) => typeof entry === 'string')) return null
    if (!Array.isArray(brief.materialIds) || !brief.materialIds.every((id) => typeof id === 'string')) return null
    brief.noteIds ??= []
    if (!Array.isArray(brief.noteIds) || !brief.noteIds.every((id) => typeof id === 'string')) return null
    if (!Array.isArray(value.sections) || !value.sections.every((section) => section
      && typeof section.id === 'string' && typeof section.title === 'string'
      && typeof section.description === 'string' && typeof section.words === 'number')) return null
    if (!Array.isArray(value.sources) || !value.sources.every((source) => source
      && typeof source.label === 'string' && ['corpus', 'note', 'material'].includes(source.origin))) return null
    if (!Array.isArray(value.gaps) || !value.gaps.every((gap) => typeof gap === 'string')) return null
    return {
      schemaVersion: 1, brief, sections: value.sections, editorContent: value.editorContent,
      documentId: value.documentId, savedInLibrary: value.savedInLibrary === true,
      documentTopic: value.documentTopic, cover: value.cover, sources: value.sources, gaps: value.gaps,
    }
  } catch {
    return null
  }
}
