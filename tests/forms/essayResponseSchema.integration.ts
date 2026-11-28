import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { GoogleGenAI } from '@google/genai'

let modelText = ''
let rejectRequest = false
const transport = mock.fn(async (_url: unknown, _init?: RequestInit) => {
  if (rejectRequest) {
    return Response.json({ error: { code: 400, message: 'Invalid request', status: 'INVALID_ARGUMENT' } }, { status: 400 })
  }
  return Response.json({
    candidates: [{ finishReason: 'STOP', content: { role: 'model', parts: [{ text: modelText }] } }],
  })
})
const client = new GoogleGenAI({
  vertexai: true,
  apiKey: 'offline-test-key',
  httpOptions: { fetch: transport },
})

mock.module('server-only', { namedExports: {} })
mock.module('../../src/server/vertex-rag/client.ts', { namedExports: { getGoogleAI: () => client } })
const { generateEssayJson } = await import('../../src/server/essays/generateEssayJson')
const { EssayTextResponse } = await import('../../src/server/schema')

const response = {
  status: 'ready',
  gaps: [],
  sections: [{ title: 'Studium przypadku', paragraphs: ['Opis fikcyjnego przypadku.'] }],
  formAnswers: { f1: 'Brak danych', f2: 'Ma trudności' },
  formTables: { t1: [['Doba 1', 'Pomiar kontrolny']] },
}

test('sends a structured response schema to Vertex and preserves dynamic guide fields', async () => {
  modelText = JSON.stringify(response)
  const before = transport.mock.callCount()
  const result = await generateEssayJson(EssayTextResponse, 'Pole formularza: f1, f2. Tabela: t1.', new AbortController().signal)
  assert.equal(transport.mock.callCount() - before, 1)
  const body = JSON.parse(String(transport.mock.calls.at(-1)?.arguments[1]?.body))
  const config = body.generationConfig
  assert.equal(config.responseMimeType, 'application/json')
  assert.ok(config.responseJsonSchema)
  const { properties } = config.responseJsonSchema
  assert.equal(properties.formAnswers.additionalProperties.type, 'string')
  assert.equal(properties.formTables.additionalProperties.items.items.type, 'string')
  assert.doesNotMatch(JSON.stringify(config.responseJsonSchema), /"(?:minItems|maxItems|minimum|maximum)":/)
  assert.doesNotMatch(JSON.stringify(body.contents), /SCHEMAT JSON/)
  assert.deepEqual(result.formAnswers, response.formAnswers)
  assert.deepEqual(result.formTables, response.formTables)
})

test('a Vertex request rejection uses the single request allowance', async () => {
  const before = transport.mock.callCount()
  rejectRequest = true
  try {
    await assert.rejects(
      generateEssayJson(EssayTextResponse, 'Wypełnij formularz.', new AbortController().signal),
      /Generowanie jest chwilowo niedostępne/,
    )
    assert.equal(transport.mock.callCount() - before, 1)
  } finally {
    rejectRequest = false
  }
})

test('rejects malformed JSON and invalid guide payloads after one attempt each', async () => {
  const invalidResponses = [
    '{"status":"ready","gaps":[],}',
    JSON.stringify({ ...response, formAnswers: { f1: 'a'.repeat(1501) } }),
    JSON.stringify({ ...response, formTables: { t1: [[42, 'Pomiar kontrolny']] } }),
    JSON.stringify({ ...response, formTables: { t1: [Array(9).fill('Nieprawidłowa kolumna')] } }),
  ]
  for (const text of invalidResponses) {
    modelText = text
    const before = transport.mock.callCount()
    await assert.rejects(
      generateEssayJson(EssayTextResponse, 'Wypełnij formularz.', new AbortController().signal),
      /Nie udało się odczytać odpowiedzi/,
    )
    assert.equal(transport.mock.callCount() - before, 1)
  }
})
