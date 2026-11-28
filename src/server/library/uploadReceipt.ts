import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'
import { UploadReceiptSchema } from '@/server/schema'
import type { UploadedMaterialDetails } from '@/types/materialsTypes'

function signatureFor(payload: string) {
  const token = process.env.UPLOADTHING_TOKEN?.trim()
  if (!token) throw new Error('Brak konfiguracji przesyłania materiałów.')

  const key = createHmac('sha256', token).update('wolfmed:material-upload-receipt:v1').digest()
  return createHmac('sha256', key).update(payload).digest()
}

export function signUploadReceipt(userId: string, material: UploadedMaterialDetails) {
  const receipt = UploadReceiptSchema.parse({ userId, material, expiresAt: Date.now() + 30 * 60_000 })
  const payload = Buffer.from(JSON.stringify(receipt)).toString('base64url')
  return `${payload}.${signatureFor(payload).toString('base64url')}`
}

export function verifyUploadReceipt(value: string, userId: string) {
  const [payload, signature, extra] = value.split('.')
  if (!payload || !signature || extra !== undefined || !/^[\w-]{43}$/.test(signature)) return null
  const expected = signatureFor(payload)
  const provided = Buffer.from(signature, 'base64url')
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return null

  const receipt = UploadReceiptSchema.safeParse(JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')))
  if (!receipt.success || receipt.data.userId !== userId || receipt.data.expiresAt <= Date.now()) return null
  return receipt.data.material
}
