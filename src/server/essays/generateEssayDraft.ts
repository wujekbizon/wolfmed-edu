import 'server-only'
import { ESSAY_BACKGROUND_AREAS, ESSAY_CONTEXT_CHARS, ESSAY_SEARCH_TOPIC_CHARS } from '@/constants/essay'
import { ESSAY_FINAL_PASS_PROMPT, ESSAY_INITIAL_PASS_PROMPT } from '@/constants/essayPrompts'
import { dedupeContextSources } from '@/helpers/dedupeContextSources'
import { formatContextChunks } from '@/helpers/formatContextChunks'
import { retrieveContext } from '@/server/retrieval/context'
import { EssayGuideInitialResponse, EssayGuideTextResponse, EssayInitialResponse, EssayTextResponse } from '@/server/schema'
import type { RetrievedContext } from '@/types/retrievalTypes'
import { generateEssayJson } from './generateEssayJson'

export async function generateEssayDraft(
  userId: string,
  topic: string,
  prompt: string,
  context: RetrievedContext,
  careInForm: boolean,
  signal: AbortSignal,
) {
  const firstPrompt = `${ESSAY_INITIAL_PASS_PROMPT}\n\n${prompt}\nMATERIAŁY:\n${formatContextChunks(context.chunks)}`
  const first = careInForm
    ? await generateEssayJson(EssayGuideInitialResponse, firstPrompt, signal)
    : await generateEssayJson(EssayInitialResponse, firstPrompt, signal)
  if (first.status !== 'needs_background') return { result: first, context }

  const missingBackground = { result: first, context }
  const { searchTopic, backgroundArea } = first
  if (!searchTopic || searchTopic.length > ESSAY_SEARCH_TOPIC_CHARS || !backgroundArea || !/^[\p{L}\p{M}\d -]+$/u.test(searchTopic) ||
      !/\p{L}/u.test(searchTopic) || /\d{3,}/u.test(searchTopic)) return missingBackground
  const titleWords = topic.normalize('NFC').toLocaleLowerCase('pl-PL').replace(/[^\p{L}\p{M}\p{N}-]+/gu, ' ').trim()
  const subject = searchTopic.normalize('NFC').replace(/ +/g, ' ')
  if (!` ${titleWords} `.includes(` ${subject.toLocaleLowerCase('pl-PL')} `)) return missingBackground

  let remaining = ESSAY_CONTEXT_CHARS - context.chunks.reduce((sum, chunk) => sum + chunk.text.length, 0)
  if (remaining <= 0) return missingBackground
  signal.throwIfAborted()
  const knowledge = await retrieveContext({
    userId, query: `${subject} ${ESSAY_BACKGROUND_AREAS[backgroundArea]}`.trim(), mode: 'canonical_only', signal, strictCorpus: true,
  })
  const background = knowledge.chunks.filter(({ origin, text }) => {
    if (origin !== 'corpus' || !text.trim() || text.length > remaining) return false
    remaining -= text.length
    return true
  })
  if (!background.length) return missingBackground

  signal.throwIfAborted()
  const chunks = [...context.chunks, ...background]
  const finalPrompt = `${ESSAY_FINAL_PASS_PROMPT}\n\n${prompt}\nMATERIAŁY:\n${formatContextChunks(chunks)}`
  const result = careInForm
    ? await generateEssayJson(EssayGuideTextResponse, finalPrompt, signal)
    : await generateEssayJson(EssayTextResponse, finalPrompt, signal)
  return { result, context: { chunks, hasCanonical: true, sources: dedupeContextSources(chunks) } }
}
