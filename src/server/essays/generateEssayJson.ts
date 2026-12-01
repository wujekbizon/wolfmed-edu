import 'server-only'
import { ThinkingLevel } from '@google/genai'
import { z } from 'zod'
import { getGoogleAI } from '@/server/vertex-rag/client'
import { ESSAY_MODEL, ESSAY_OUTPUT_TOKENS } from '@/constants/essay'
import { ESSAY_SYSTEM_PROMPT } from '@/constants/essayPrompts'

export async function generateEssayJson<T>(schema: z.ZodType<T>, prompt: string, signal: AbortSignal): Promise<T> {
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
  }).catch(() => {
    throw new Error(signal.aborted ? 'Generowanie trwało zbyt długo. Spróbuj ponownie.' : 'Generowanie jest chwilowo niedostępne. Spróbuj ponownie później.')
  })
  if (response.candidates?.[0]?.finishReason === 'MAX_TOKENS') {
    throw new Error('Praca przekracza limit odpowiedzi. Zawęź temat lub zakres pracy.')
  }
  let decoded: unknown
  try {
    const text = response.text?.trim() ?? ''
    const fenced = /^\x60{3}(?:json)?\s*([\s\S]*?)\s*\x60{3}$/i.exec(text)
    decoded = JSON.parse(fenced?.[1] ?? text)
  } catch {
    throw new Error('Nie udało się odczytać odpowiedzi. Spróbuj ponownie.')
  }
  const result = schema.safeParse(decoded)
  if (result.success) return result.data
  throw new Error('Nie udało się odczytać odpowiedzi. Spróbuj ponownie.')
}
