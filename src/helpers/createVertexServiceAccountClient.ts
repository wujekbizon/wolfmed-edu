import 'server-only'
import { JWT } from 'google-auth-library-vertex'

export function createVertexServiceAccountClient(scopes: string[]): JWT | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.trim()
  if (!raw) return null

  try {
    const json = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf-8')
    const { client_email, private_key } = JSON.parse(json)
    if (!client_email || !private_key) {
      throw new Error('missing client_email or private_key')
    }
    return new JWT({ email: client_email, key: private_key, scopes })
  } catch (error) {
    console.error('Failed to parse GOOGLE_SERVICE_ACCOUNT_KEY:', error)
    return null
  }
}
