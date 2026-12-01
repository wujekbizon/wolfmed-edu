import { stripContextCitations } from '@/helpers/stripContextCitations'
import type { EssayDocumentSection } from '@/types/essayTypes'

export function buildEssayDocument(topic: string, sections: EssayDocumentSection[]): string {
  const defaults = { version: 1, format: '', indent: 0, direction: null }
  const textBlock = (type: 'heading' | 'paragraph', text: string, tag?: 'h1' | 'h2' | 'h3') => ({
    ...defaults,
    type,
    ...(tag ? { tag } : {}),
    children: text ? [{ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' }] : [],
  })
  const children = [
    textBlock('heading', topic, 'h1'),
    ...sections.flatMap((section) => [
      ...(section.title ? [textBlock('heading', section.title, section.headingLevel ?? 'h2')] : []),
      ...section.paragraphs.map((text) => textBlock('paragraph', stripContextCitations(text))),
      ...(section.tables ?? []).map((table) => ({
        ...defaults,
        type: 'table',
        children: table.map((row, rowIndex) => ({
          ...defaults,
          type: 'tablerow',
          children: row.map((text) => ({
            ...defaults,
            type: 'tablecell',
            headerState: rowIndex === 0 && !section.tablesWithoutHeader ? 1 : 0,
            colSpan: 1,
            rowSpan: 1,
            children: [textBlock('paragraph', stripContextCitations(text))],
          })),
        })),
      })),
    ]),
  ]
  return JSON.stringify({ root: { ...defaults, type: 'root', children } })
}
