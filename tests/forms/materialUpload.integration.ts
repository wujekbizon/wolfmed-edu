import assert from 'node:assert/strict'
import { after, mock, test } from 'node:test'
import { EMPTY_FORM_STATE } from '@/constants/formState'
import { createMaterialUploadDb } from './fixtures/materialUploadDb'

const userId = 'mock-owner'
const fileKey = 'mock-upload-key'
const materialId = 'mock-material-id'
const { saved, quotaCharges, db } = createMaterialUploadDb(materialId)
const storage = new Set<string>()
const background: Array<() => Promise<void>> = []
const deleteFiles = mock.fn(async (keys: string[]) => {
  for (const key of keys) storage.delete(key)
})

mock.module('@clerk/nextjs/server', { namedExports: { auth: async () => ({ userId }) } })
mock.module('next/server', { namedExports: { after: (work: () => Promise<void>) => background.push(work) } })
mock.module('next/cache', { namedExports: { revalidatePath: () => {} } })
mock.module('uploadthing/server', { namedExports: { UTApi: class { deleteFiles = deleteFiles } } })
mock.module('../../src/lib/rateLimit.ts', { namedExports: { checkRateLimit: async () => ({ success: true }) } })
mock.module('../../src/server/premium.ts', { namedExports: { getIsPremium: async () => true } })
mock.module('../../src/server/db/index.ts', { namedExports: { db } })
mock.module('server-only', { namedExports: {} })
mock.module('../../src/server/vertex-rag/client.ts', {
  namedExports: { getGoogleAI: () => { throw new Error('Unexpected Google AI call') } },
})
mock.module('../../src/server/library/sync-material.ts', {
  namedExports: { syncMaterialChunks: async () => {
    const material = saved.get(fileKey)
    assert.ok(material)
    const { extractDocumentText } = await import('../../src/server/library/extract')
    await extractDocumentText(material.url, material.type)
  } },
})

const { uploadMaterialAction } = await import('../../src/actions/upload-material')
const { signUploadReceipt } = await import('../../src/server/library/uploadReceipt')
const previousToken = process.env.UPLOADTHING_TOKEN
process.env.UPLOADTHING_TOKEN = 'synthetic-test-token'
after(() => {
  if (previousToken === undefined) delete process.env.UPLOADTHING_TOKEN
  else process.env.UPLOADTHING_TOKEN = previousToken
})

function submission(url: string, receipt?: string) {
  const form = new FormData()
  form.set('title', 'source.txt')
  form.set('key', fileKey)
  form.set('fileUrl', url)
  form.set('type', 'text/plain')
  form.set('category', 'Test')
  form.set('size', '64')
  if (receipt) form.set('receipt', receipt)
  return form
}

test('unverified upload URLs never reach server fetch', async (t) => {
  const fetchFile = t.mock.method(globalThis, 'fetch', async () => new Response('Local fixture text'))
  const submittedUrl = 'https://untrusted.example.test/source.txt'
  const valid = signUploadReceipt(userId, { key: fileKey, url: submittedUrl, title: 'source.txt', type: 'text/plain', size: 64 })
  const [payload, signature] = valid.split('.')
  const tampered = `${payload}.${signature?.startsWith('A') ? 'B' : 'A'}${signature?.slice(1)}`
  const foreign = signUploadReceipt('other-user', { key: fileKey, url: submittedUrl, title: 'source.txt', type: 'text/plain', size: 64 })
  for (const receipt of [undefined, tampered, foreign]) {
    const result = await uploadMaterialAction(EMPTY_FORM_STATE, submission(submittedUrl, receipt))
    assert.equal(result.status, 'ERROR')
  }
  for (const work of background.splice(0)) await work()

  assert.deepEqual(fetchFile.mock.calls.map((call) => call.arguments[0]), [],
    'A browser-supplied URL must never be fetched')
  assert.equal(saved.size, 0)
})

test('retrying a saved upload never deletes its file', async (t) => {
  saved.clear()
  background.length = 0
  const url = 'https://example.ufs.sh/f/mock-upload-key'
  const receipt = signUploadReceipt(userId, { key: fileKey, url, title: 'source.txt', type: 'text/plain', size: 64 })
  const form = submission('https://untrusted.example.test/source.txt', receipt)
  storage.add(fileKey)
  const first = await uploadMaterialAction(EMPTY_FORM_STATE, form)
  assert.equal(first.status, 'SUCCESS')
  assert.equal(first.values?.materialId, materialId)

  const retry = await uploadMaterialAction(EMPTY_FORM_STATE, form)

  assert.deepEqual(deleteFiles.mock.calls.map((call) => call.arguments[0]), [],
    'A duplicate save must not delete the previously saved file')
  assert.ok(storage.has(fileKey))
  assert.equal(retry.status, 'SUCCESS')
  assert.equal(retry.values?.materialId, materialId)
  assert.equal(saved.get(fileKey)?.url, url)
  assert.equal(quotaCharges(), 1)
  assert.equal(background.length, 1)
  const fetchFile = t.mock.method(globalThis, 'fetch', async () => new Response('Local fixture text'))
  for (const work of background.splice(0)) await work()
  assert.deepEqual(fetchFile.mock.calls.map((call) => call.arguments[0]), [url])
})
