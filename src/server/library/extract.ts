import 'server-only'
import { ThinkingLevel } from '@google/genai'
import { getGoogleAI } from '@/server/vertex-rag/client'
import {
  EXTRACTION_MAX_OUTPUT_TOKENS,
  EXTRACTION_MODEL,
  MATERIAL_EXTRACTION_TIMEOUT_MS,
  MATERIAL_TXT_MAX_BYTES,
} from '@/constants/materialPreparation'

const EXTRACTION_PROMPT = `Przepisz CAŁY tekst z tego dokumentu.

ZASADY:
- Zachowaj kolejność i strukturę: nagłówki, akapity, listy, tabele wierszami.
- Przepisz również tekst ze skanów i obrazów, jeśli jest czytelny.
- Nie streszczaj, nie komentuj, nie dodawaj nic od siebie.
- Nie pisz wstępu ani podsumowania — zwróć wyłącznie treść dokumentu.
- Pomiń numery stron, nagłówki i stopki powtarzane na każdej stronie.`

/**
 * Reads a document's text with Gemini, once, at upload.
 *
 * Deliberately not a Node PDF library: the app already hands base64 PDFs to
 * Gemini and it reads them, so this is one call on a path already in
 * production. It also handles scanned skrypty, where a text-layer parser
 * returns nothing at all — the model reads the page as an image.
 */
export async function extractDocumentText(
  fileUrl: string,
  mimeType: string
): Promise<string> {
  const signal = AbortSignal.timeout(MATERIAL_EXTRACTION_TIMEOUT_MS)
  const response = await fetch(fileUrl, { signal })
  if (!response.ok) {
    throw new Error(`Nie udało się pobrać pliku (${response.status})`)
  }
  return extractDocumentBytes(await response.arrayBuffer(), mimeType, signal)
}

export async function extractDocumentBytes(
  bytes: ArrayBuffer,
  mimeType: string,
  signal = AbortSignal.timeout(MATERIAL_EXTRACTION_TIMEOUT_MS),
): Promise<string> {
  if (mimeType === 'text/plain') {
    if (bytes.byteLength > MATERIAL_TXT_MAX_BYTES) throw new Error('Plik TXT przekracza limit 1 MB.')
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, '').trim()
  }

  const base64 = Buffer.from(bytes).toString('base64')
  const ai = getGoogleAI(EXTRACTION_MODEL)

  const result = await ai.models.generateContent({
    model: EXTRACTION_MODEL,
    contents: [
      {
        role: 'user',
        parts: [{ inlineData: { data: base64, mimeType } }, { text: EXTRACTION_PROMPT }],
      },
    ],
    config: {
      maxOutputTokens: EXTRACTION_MAX_OUTPUT_TOKENS,
      abortSignal: signal,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
    },
  })

  return (result.text || '').trim()
}
