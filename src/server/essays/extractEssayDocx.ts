import { readEssayDocxNodes } from './readEssayDocxNodes'

export function extractEssayDocx(bytes: ArrayBuffer, xmlLimit: number): string {
  const output: string[] = []
  const visit = (nodes: unknown, depth: number) => {
    if (!Array.isArray(nodes)) return
    if (depth > 64) throw new Error('Invalid Word document structure')
    for (const node of nodes) {
      for (const [tag, value] of Object.entries(node as Record<string, unknown>)) {
        if (tag === 'w:t' && Array.isArray(value)) {
          for (const item of value) if (typeof item['#text'] === 'string') output.push(item['#text'])
        } else if (tag === 'w:tab') output.push('\t')
        else if (tag === 'w:br') output.push('\n')
        else visit(value, depth + 1)
        if (tag === 'w:p') output.push('\n')
        if (tag === 'w:tc') {
          if (output.at(-1) === '\n') output.pop()
          output.push(' | ')
        }
        if (tag === 'w:tr') {
          if (output.at(-1) === ' | ') output.pop()
          output.push('\n')
        }
      }
    }
  }
  visit(readEssayDocxNodes(bytes, xmlLimit), 0)
  return output.join('').trim()
}
