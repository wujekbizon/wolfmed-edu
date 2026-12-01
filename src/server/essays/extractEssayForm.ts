import { readEssayDocxNodes } from './readEssayDocxNodes'
import { parseEssayFormLine } from './parseEssayFormLine'
import type { EssayFormCell, EssayFormField, EssayFormTemplate } from '@/types/essayFormTypes'

type XmlNode = Record<string, unknown>

function children(value: unknown): XmlNode[] {
  return Array.isArray(value) ? value : []
}

function nodeText(value: unknown, depth = 0): string {
  if (depth > 64) throw new Error('Invalid form structure')
  return children(value).flatMap((node) => Object.entries(node).map(([tag, next]) => {
    if (tag === 'w:tab') return '\t'
    if (tag === 'w:br') return '\n'
    if (tag === '#text') return typeof next === 'string' ? next : ''
    if (tag === 'mc:AlternateContent') {
      const branch = children(next).find((item) => item['mc:Choice'])?.['mc:Choice']
        ?? children(next).find((item) => item['mc:Fallback'])?.['mc:Fallback']
      return nodeText(branch, depth + 1)
    }
    if (tag === 'w:p') return nodeText(next, depth + 1) + '\n'
    return nodeText(next, depth + 1)
  })).join('')
}

export function extractEssayForm(bytes: ArrayBuffer, xmlLimit: number, sourceLabel: string): EssayFormTemplate {
  const doc = children(readEssayDocxNodes(bytes, xmlLimit)).find((node) => node['w:document'])
  const body = children(children(doc?.['w:document']).find((node) => node['w:body'])?.['w:body'])
  const title = sourceLabel.replace(/^Załącznik \d+ · /u, '').replace(/\.docx$/iu, '')
  const form: EssayFormTemplate = { sourceLabel, title, fields: [], repeatTables: [], blocks: [] }
  let context = ''
  const addField = (label: string, options?: string[], multiple?: boolean): EssayFormField => {
    const privateField = /nazwisko|\bimię\b|pesel|inicjały|adres|\bpokój\b|miejsce pracy|miejsce urodzenia|telefon/iu.test(label)
    const field = { id: `f${form.fields.length + 1}`, label, context, privateField, ...(options?.length ? { options } : {}), ...(multiple ? { multiple } : {}) }
    form.fields.push(field)
    return field
  }

  for (const block of body) {
    if (block['w:p']) {
      for (const line of nodeText(block['w:p']).split('\n').map((value) => value.trim()).filter(Boolean)) {
        const fields = parseEssayFormLine(line)
        if (fields.length) {
          const ids = fields.map(({ label, options, multiple }) => addField(label, options, multiple).id)
          const previous = form.blocks.at(-1)
          if (previous?.kind === 'fields' && previous.ids.length + ids.length <= 10) previous.ids.push(...ids)
          else form.blocks.push({ kind: 'fields', ids })
        } else if (line.startsWith('□') && form.blocks.at(-1)?.kind === 'fields' && form.fields.at(-1)?.options) {
          form.fields.at(-1)?.options?.push(...line.split('□').map((option) => option.trim()).filter(Boolean))
        } else if (/[\p{L}\d]/u.test(line) && line !== context) {
          context = line
          form.blocks.push({ kind: 'heading', text: line })
        }
      }
    }
    if (!block['w:tbl']) continue
    const rows = children(block['w:tbl']).filter((row) => row['w:tr']).map((row) =>
      children(row['w:tr']).filter((cell) => cell['w:tc']).map((cell) => nodeText(cell['w:tc']).replace(/\s+/g, ' ').trim()))
    const headers = rows[0]
    if (!headers?.length || !rows.some((row) => row.some(Boolean))) continue
    const careLabels = rows.slice(0, 5).map(([label]) => label ?? '')
    if (careLabels.length === 5 && /diagnoz|potrzeba/iu.test(careLabels[0]!) && /cel/iu.test(careLabels[1]!) &&
        /planowan/iu.test(careLabels[2]!) && /zrealizowan/iu.test(careLabels[3]!) && /ocena|wynik/iu.test(careLabels[4]!) &&
        rows.every((row) => row.length === 2 && !row[1])) {
      if (!form.blocks.some(({ kind }) => kind === 'care')) form.blocks.push({ kind: 'care', labels: careLabels })
      continue
    }

    const bodyRows = rows.slice(1)
    const hasHeader = headers.every(Boolean)
    if (hasHeader && bodyRows.length && bodyRows.every((row) => row.length === headers.length && row.every((cell) => !cell))) {
      if (!form.repeatTables.some((table) => table.context === context && table.headers.join('\0') === headers.join('\0'))) {
        const table = { id: `t${form.repeatTables.length + 1}`, headers, context }
        form.repeatTables.push(table)
        form.blocks.push({ kind: 'repeat', id: table.id })
      }
    } else if (hasHeader && bodyRows.length && bodyRows.every((row) =>
      row.length === headers.length && row[0] && row.slice(1).every((cell) => /^□$/u.test(cell)))) {
      form.blocks.push({
        kind: 'choices', headers, ids: bodyRows.map((row) => addField(row[0]!, headers.slice(1)).id),
      })
    } else {
      const cells: EssayFormCell[][] = rows.map((row, rowIndex) => row.map((cell, colIndex) => {
        if (cell && cell !== '□') return cell
        const rowLabel = row.find((value) => value && value !== '□')
        const colLabel = hasHeader ? headers[colIndex] : undefined
        const label = [rowLabel, colLabel].filter(Boolean).join(' · ') || `Wiersz ${rowIndex + 1}, kolumna ${colIndex + 1}`
        return { fieldId: addField(label).id }
      }))
      form.blocks.push({ kind: 'table', rows: cells, hasHeader })
    }
  }
  return form
}
