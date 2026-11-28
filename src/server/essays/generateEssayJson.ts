import 'server-only'
import { ApiError, ThinkingLevel } from '@google/genai'
import { z } from 'zod'
import { getGoogleAI } from '@/server/vertex-rag/client'
import { ESSAY_MODEL, ESSAY_OUTPUT_TOKENS } from '@/constants/essay'
import { ESSAY_SYSTEM_PROMPT } from '@/constants/essayPrompts'

export async function generateEssayJson<T>(schema: z.ZodType<T>, prompt: string, signal: AbortSignal): Promise<T> {
  const diagnostics = process.env.NODE_ENV === 'development'
  const responseJsonSchema = z.toJSONSchema(schema, {
    io: 'input',
    override: ({ jsonSchema }) => {
      delete jsonSchema.default
      delete jsonSchema.propertyNames
      delete jsonSchema.minLength
      delete jsonSchema.maxLength
      delete jsonSchema.minItems
      delete jsonSchema.maxItems
      delete jsonSchema.minimum
      delete jsonSchema.maximum
    },
  })
  delete responseJsonSchema.$schema
  if (diagnostics) {
    console.log(
      '[essay] Gemini request prompt\nSystem instruction:\n%s\n\nresponseJsonSchema:\n%s\n\nContents:\n%s',
      ESSAY_SYSTEM_PROMPT, JSON.stringify(responseJsonSchema), prompt,
    )
  }
  const response = await getGoogleAI(ESSAY_MODEL).models.generateContent({
    model: ESSAY_MODEL,
    contents: prompt,
    config: {
      systemInstruction: ESSAY_SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      responseJsonSchema,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      maxOutputTokens: ESSAY_OUTPUT_TOKENS,
      httpOptions: { retryOptions: { attempts: 1 } },
      abortSignal: signal,
    },
  }).catch((error: unknown) => {
    if (diagnostics) {
      console.warn('[essay] Gemini request failed', {
        model: ESSAY_MODEL,
        status: error instanceof ApiError ? error.status : undefined,
        timedOut: signal.aborted,
        detail: error instanceof ApiError ? error.message : undefined,
      })
    }
    throw new Error(signal.aborted ? 'Generowanie trwało zbyt długo. Spróbuj ponownie.' : 'Generowanie jest chwilowo niedostępne. Spróbuj ponownie później.')
  })
  const finishReason = response.candidates?.[0]?.finishReason
  if (finishReason === 'MAX_TOKENS') {
    if (diagnostics) console.warn('[essay] Gemini output limit reached', { model: ESSAY_MODEL, finishReason })
    throw new Error('Praca przekracza limit odpowiedzi. Zawęź temat lub skróć plan.')
  }
  let decoded: unknown
  let characters = 0
  try {
    const rawText = response.text ?? ''
    if (diagnostics) console.log('[essay] Gemini raw response (finishReason: %s)\n%s', finishReason, rawText)
    const text = rawText.trim()
    characters = text.length
    const fenced = /^\x60{3}(?:json)?\s*([\s\S]*?)\s*\x60{3}$/i.exec(text)
    decoded = JSON.parse(fenced?.[1] ?? text)
  } catch {
    if (diagnostics) console.warn('[essay] Gemini returned invalid JSON', { model: ESSAY_MODEL, finishReason, characters })
    throw new Error('Nie udało się odczytać odpowiedzi. Spróbuj ponownie.')
  }
  const result = schema.safeParse(decoded)
  if (result.success) return result.data
  if (diagnostics) {
    console.warn('[essay] Gemini response schema mismatch', {
      model: ESSAY_MODEL,
      finishReason,
      characters,
      issueCount: result.error.issues.length,
      issues: result.error.issues.slice(0, 10).map(({ path, code }) => ({ path: path.join('.'), code })),
    })
  }
  throw new Error('Nie udało się odczytać odpowiedzi. Spróbuj ponownie.')
}
