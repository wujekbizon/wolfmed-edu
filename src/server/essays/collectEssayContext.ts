import 'server-only'
import { retrieveContext } from '@/server/retrieval/context'
import { ESSAY_CONTEXT_CHARS } from '@/constants/essay'
import { dedupeContextSources } from '@/helpers/dedupeContextSources'
import type { EssayBrief } from '@/types/essayTypes'
import type { ContextChunk } from '@/types/retrievalTypes'

export async function collectEssayContext(userId: string, brief: EssayBrief, attachments: ContextChunk[] = []) {
  const context = await retrieveContext({
    userId,
    query: brief.topic,
    mode: 'canonical_with_explicit_resources',
    attachmentSourceIds: brief.materialIds,
    attachmentNoteIds: brief.noteIds ?? [],
  })
  const chunks = [...attachments, ...context.chunks]
  if (chunks.reduce((total, chunk) => total + chunk.text.length, 0) > ESSAY_CONTEXT_CHARS) {
    throw new Error('Wybrane źródła są zbyt obszerne. Wybierz mniej plików lub notatek albo zawęź temat.')
  }
  return { ...context, chunks, sources: dedupeContextSources(chunks) }
}
