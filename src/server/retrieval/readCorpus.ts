import 'server-only'
import { RAG_CANDIDATE_TIMEOUT_MS } from '@/constants/rag'
import { selectCorpusChunks } from '@/helpers/selectCorpusChunks'
import { retrieveContexts } from '@/server/vertex-rag/retrieve'
import type { ContextChunk, CorpusRelevance } from '@/types/retrievalTypes'

export async function readCorpus(
  query: string,
  topK: number,
  relevance: CorpusRelevance,
  strict = false,
  signal?: AbortSignal,
): Promise<ContextChunk[]> {
  try {
    const timeout = signal || relevance === 'model' || strict ? AbortSignal.timeout(RAG_CANDIDATE_TIMEOUT_MS) : undefined
    const contexts = await retrieveContexts(query, {
      topK,
      ...(timeout ? { signal: signal ? AbortSignal.any([signal, timeout]) : timeout } : {}),
    })
    const candidates: ContextChunk[] = contexts
      .filter((context) => context.text.trim().length > 0)
      .map((context) => ({
        text: context.text,
        origin: 'corpus',
        label: context.sourceDisplayName ?? 'Baza wiedzy',
        score: context.score,
      }))
    return selectCorpusChunks(candidates, relevance)
  } catch (error) {
    console.error('[retrieval] Corpus search failed:', error)
    if (relevance === 'model' || strict || signal?.aborted) {
      throw new Error('Baza wiedzy jest chwilowo niedostępna. Spróbuj ponownie za chwilę.')
    }
    return []
  }
}
