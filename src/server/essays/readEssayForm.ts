import 'server-only'
import { z } from 'zod'
import { ESSAY_ATTACHMENT_FIELD, ESSAY_CONTEXT_CHARS, ESSAY_MAX_FORM_FIELDS } from '@/constants/essay'
import { EssayAttachmentsSchema, EssayFormAttachmentIndexSchema } from '@/server/schema'
import { essayAttachmentLabel } from '@/helpers/essayAttachmentLabel'
import { extractEssayForm } from './extractEssayForm'
import type { EssayFormTemplate } from '@/types/essayFormTypes'

export async function readEssayForm(entries: FormDataEntryValue[], selection: FormDataEntryValue | null): Promise<EssayFormTemplate | undefined> {
  if (selection === null) return undefined
  const index = EssayFormAttachmentIndexSchema.parse({ attachments: selection }).attachments
  const { attachments } = EssayAttachmentsSchema.parse({ attachments: entries })
  const file = attachments[index]
  const fail = (message: string) => new z.ZodError([{ code: 'custom', path: [ESSAY_ATTACHMENT_FIELD], message }])
  if (!file) throw fail('Nie znaleziono wybranego formularza w załącznikach.')
  if (!/\.docx$/i.test(file.name)) throw fail('Wybierz formularz w formacie DOCX.')

  let form: EssayFormTemplate
  try {
    form = extractEssayForm(await file.arrayBuffer(), ESSAY_CONTEXT_CHARS * 10, essayAttachmentLabel(file.name, index))
  } catch {
    throw fail('Nie udało się odczytać wybranego formularza DOCX.')
  }
  if (!form.fields.length && !form.repeatTables.length && !form.blocks.some(({ kind }) => kind === 'care')) {
    throw fail('W wybranym DOCX nie znaleziono rozpoznawalnych pól ani tabel formularza.')
  }
  if (form.fields.length > ESSAY_MAX_FORM_FIELDS) throw fail(`Formularz może zawierać najwyżej ${ESSAY_MAX_FORM_FIELDS} pól.`)
  return form
}
