import 'server-only'
import { extractDocumentBytes } from '@/server/library/extract'
import { ESSAY_ATTACHMENT_FIELD, ESSAY_CONTEXT_CHARS } from '@/constants/essay'
import { EssayAttachmentsSchema } from '@/server/schema'
import { z } from 'zod'
import { extractEssayDocx } from './extractEssayDocx'
import { essayAttachmentLabel } from '@/helpers/essayAttachmentLabel'
import type { ContextChunk } from '@/types/retrievalTypes'

export async function readEssayAttachments(entries: FormDataEntryValue[]): Promise<ContextChunk[]> {
  const files = EssayAttachmentsSchema.parse({ [ESSAY_ATTACHMENT_FIELD]: entries }).attachments
  const chunks: ContextChunk[] = []
  let remaining = ESSAY_CONTEXT_CHARS
  for (const [index, file] of files.entries()) {
    const name = file.name.replace(/[\x00-\x1f\x7f]/g, ' ').slice(0, 160)
    const label = essayAttachmentLabel(file.name, index)
    let text: string
    try {
      const bytes = await file.arrayBuffer()
      const extension = file.name.split('.').pop()?.toLowerCase()
      if (extension === 'pdf' && !Buffer.from(bytes, 0, Math.min(bytes.byteLength, 5)).equals(Buffer.from('%PDF-'))) {
        throw new Error('Invalid PDF')
      }
      text = extension === 'docx'
        ? extractEssayDocx(bytes, ESSAY_CONTEXT_CHARS * 10)
        : await extractDocumentBytes(bytes, extension === 'pdf' ? 'application/pdf' : 'text/plain')
      if (!text || text.includes('\0')) throw new Error('Empty attachment')
    } catch {
      throw new z.ZodError([{ code: 'custom', path: [ESSAY_ATTACHMENT_FIELD], message: `Nie udało się odczytać pliku „${name}”.` }])
    }
    remaining -= text.length
    if (remaining < 0) {
      throw new z.ZodError([{ code: 'custom', path: [ESSAY_ATTACHMENT_FIELD], message: 'Treść załączników jest zbyt długa. Wybierz krótsze pliki.' }])
    }
    chunks.push({ origin: 'material', label, text })
  }
  return chunks
}
