import 'server-only'
import path from 'node:path'
import { existsSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { Font, renderToBuffer } from '@react-pdf/renderer'
import { parseLexicalContent } from '@/helpers/safeJsonParse'
import { validateEssayNode } from '@/helpers/validateEssayNode'
import { ESSAY_PDF_BYTES } from '@/constants/essay'
import type { SourceRef } from '@/types/retrievalTypes'
import type { EssayCover } from '@/types/essayTypes'
import EssayDocument from './EssayDocument'

const essayFontDir = path.join(process.cwd(), 'public/fonts/essay')
const timesFontDir = process.env.ESSAY_TIMES_FONT_DIR?.trim()
  || (process.platform === 'win32' && process.env.SystemRoot ? path.join(process.env.SystemRoot, 'Fonts') : '')
const fontFaces = [
  { times: 'times.ttf', tinos: 'Tinos-Regular.ttf', fontWeight: 400, fontStyle: 'normal' },
  { times: 'timesbd.ttf', tinos: 'Tinos-Bold.ttf', fontWeight: 700, fontStyle: 'normal' },
  { times: 'timesi.ttf', tinos: 'Tinos-Italic.ttf', fontWeight: 400, fontStyle: 'italic' },
  { times: 'timesbi.ttf', tinos: 'Tinos-BoldItalic.ttf', fontWeight: 700, fontStyle: 'italic' },
] as const
const hasTimes = timesFontDir && fontFaces.every(({ times }) => existsSync(path.join(timesFontDir, times)))

const fonts = fontFaces.map(({ times, tinos, fontWeight, fontStyle }) => ({
  src: hasTimes ? path.join(timesFontDir, times) : path.join(essayFontDir, tinos),
  fontWeight,
  fontStyle,
}))

export async function renderEssayPdf(topic: string, editorContent: string, sources: SourceRef[], cover?: EssayCover) {
  const parsed = parseLexicalContent(editorContent)
  if (!parsed.success) throw new Error('Nie udało się odczytać treści pracy.')
  const root = validateEssayNode((parsed.content as { root: unknown }).root)
  if (root.type !== 'root') throw new Error('Nieprawidłowa struktura pracy.')
  // Fontkit caches component glyphs during subsetting, which can corrupt a later export's text mapping.
  const fontFamily = `EssaySerif-${randomUUID()}`
  Font.register({ family: fontFamily, fonts })
  const buffer = await renderToBuffer(<EssayDocument topic={topic} root={root} sources={sources} cover={cover} fontFamily={fontFamily} />)
    .finally(() => { delete Font.getRegisteredFonts()[fontFamily] })
  if (buffer.length > ESSAY_PDF_BYTES) throw new Error('PDF jest zbyt duży. Skróć treść pracy.')
  return buffer.toString('base64')
}
