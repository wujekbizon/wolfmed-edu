import 'server-only'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { Font, renderToBuffer } from '@react-pdf/renderer'
import { parseLexicalContent } from '@/helpers/safeJsonParse'
import { validateEssayNode } from '@/helpers/validateEssayNode'
import { ESSAY_PDF_BYTES } from '@/constants/essay'
import type { SourceRef } from '@/types/retrievalTypes'
import type { EssayCover } from '@/types/essayTypes'
import EssayDocument from './EssayDocument'

export async function renderEssayPdf(topic: string, editorContent: string, sources: SourceRef[], cover?: EssayCover) {
  const parsed = parseLexicalContent(editorContent)
  if (!parsed.success) throw new Error('Nie udało się odczytać treści pracy.')
  const root = validateEssayNode((parsed.content as { root: unknown }).root)
  if (root.type !== 'root') throw new Error('Nieprawidłowa struktura pracy.')
  // Fontkit caches component glyphs during subsetting, which can corrupt a later export's text mapping.
  const fontFamily = `EssayNoto-${randomUUID()}`
  Font.register({ family: fontFamily, src: path.join(process.cwd(), 'public/fonts/NotoSans-Regular.ttf') })
  const buffer = await renderToBuffer(<EssayDocument topic={topic} root={root} sources={sources} cover={cover} fontFamily={fontFamily} />)
    .finally(() => { delete Font.getRegisteredFonts()[fontFamily] })
  if (buffer.length > ESSAY_PDF_BYTES) throw new Error('PDF jest zbyt duży. Skróć treść pracy.')
  return buffer.toString('base64')
}
