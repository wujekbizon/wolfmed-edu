'use server'

import { revalidatePath } from 'next/cache'
import { EssayBriefSchema, EssayDraftSchema } from '@/server/schema'
import { requireEssayAccess } from '@/server/essays/requireEssayAccess'
import { writeEssay } from '@/server/essays/writeEssay'
import { readEssayAttachments } from '@/server/essays/readEssayAttachments'
import { readEssayForm } from '@/server/essays/readEssayForm'
import { ESSAY_ATTACHMENT_FIELD, ESSAY_FORM_ATTACHMENT_FIELD } from '@/constants/essay'
import { insertWrittenWork } from '@/server/essays/writtenWorkQueries'
import { fromErrorToFormState, toFormState } from '@/helpers/toFormState'
import type { FormState } from '@/types/actionTypes'

export async function generateEssayAction(_state: FormState, data: FormData): Promise<FormState> {
  try {
    const submitted = JSON.parse(String(data.get('draft') ?? '{}'))
    const brief = EssayBriefSchema.parse(submitted?.brief)
    const draft = EssayDraftSchema.parse({ ...submitted, brief })
    const userId = await requireEssayAccess(brief.course, 'essay:generate')
    const form = await readEssayForm(data.getAll(ESSAY_ATTACHMENT_FIELD), data.get(ESSAY_FORM_ATTACHMENT_FIELD))
    const attachments = await readEssayAttachments(data.getAll(ESSAY_ATTACHMENT_FIELD))
    const result = await writeEssay(userId, draft, attachments, form)
    if (!result.gaps.length) {
      await insertWrittenWork({
        id: result.documentId,
        userId,
        title: result.documentTopic,
        course: brief.course,
        kind: brief.kind,
        content: { ...JSON.parse(result.editorContent), cover: result.cover },
        sources: result.sources,
      }).catch(() => {
        throw new Error('Nie udało się zapisać pracy w Bibliotece. Spróbuj ponownie.')
      })
      result.savedInLibrary = true
      revalidatePath('/panel/nauka')
    }
    return { ...toFormState('SUCCESS', ''), values: { result: JSON.stringify(result), input: String(data.get('input') ?? '') } }
  } catch (error) {
    return fromErrorToFormState(error)
  }
}
