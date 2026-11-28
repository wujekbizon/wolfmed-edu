import type { EssayFormField } from '@/types/essayFormTypes'

type FieldDraft = Pick<EssayFormField, 'label' | 'options' | 'multiple'>

export function parseEssayFormLine(line: string): FieldDraft[] {
  const blank = /(?:[…\.]{3,}|…{2,}|_{3,})/u
  const chunks = line.split(blank)
  return chunks.flatMap((chunk, index) => {
    const parts = chunk
      .replace(/(□[^□\t]+?)\s+(\p{Lu}[\p{L} ]{1,45})\t+(?=\s*□)/gu, '$1\u001f$2\t')
      .split(/\u001f|\t+(?=[^\t□]+\s+tak\s*\/\s*nie)|;(?=\s*\p{L})/iu)
    return parts.flatMap<FieldDraft>((part, partIndex) => {
      const text = part.replace(/\s+/g, ' ').replace(/^[.…\s]+/u, '').trim()
      if (!text) return []
      const hasNote = text.includes('□') && /\s+Uwagi\*?$/iu.test(text) && index < chunks.length - 1
      const [head, ...choices] = (hasNote ? text.replace(/\s+Uwagi\*?$/iu, '') : text).split('□')
      const label = head?.replace(/\s+tak\s*\/\s*nie\s*$/iu, '').replace(/[:;,.\s]+$/u, '').trim() ?? ''
      const options = choices.map((value) => value.trim()).filter(Boolean)
      if (!label) return []
      if (options.length) return [{ label, options, multiple: true }, ...(hasNote ? [{ label: `Uwagi · ${label}` }] : [])]
      if (/\s+tak\s*\/\s*nie\s*$/iu.test(text)) return [{ label, options: ['Tak', 'Nie'] }]
      return index < chunks.length - 1 && partIndex === parts.length - 1 ? [{ label }] : []
    })
  })
}
