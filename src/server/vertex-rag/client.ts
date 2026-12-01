import 'server-only'
import { GoogleGenAI } from '@google/genai'
// Match the Google Auth version used by GenAI's authClient type.
import { GoogleAuth, type JWT } from 'google-auth-library-vertex'
import { createVertexServiceAccountClient } from '@/helpers/createVertexServiceAccountClient'

// Empty values copied from .env.example should use the defaults.
export const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || 'project-9d10f80c-d5df-459f-8d8'
export const LOCATION = process.env.GOOGLE_CLOUD_LOCATION || 'europe-west3'

const SCOPES = ['https://www.googleapis.com/auth/cloud-platform']

let serviceAccountClient: JWT | null | undefined
function getServiceAccountClient(): JWT | null {
  if (serviceAccountClient === undefined) {
    serviceAccountClient = createVertexServiceAccountClient(SCOPES)
  }
  return serviceAccountClient
}

function buildAuthOptions() {
  const authClient = getServiceAccountClient()
  return { scopes: SCOPES, projectId: PROJECT_ID, ...(authClient ? { authClient } : {}) }
}

let auth: GoogleAuth | null = null
function getAuthClient(): GoogleAuth {
  if (!auth) {
    auth = new GoogleAuth(buildAuthOptions())
  }
  return auth
}

export async function getAccessToken(): Promise<string> {
  const client = await getAuthClient().getClient()
  const tokenResponse = await client.getAccessToken()
  if (!tokenResponse.token) {
    throw new Error('Failed to obtain access token from ADC')
  }
  return tokenResponse.token
}

export function getGoogleAI(model?: string): GoogleGenAI {
  const googleAuthOptions = buildAuthOptions()
  return new GoogleGenAI({
    vertexai: true,
    project: PROJECT_ID,
    location: model === 'gemini-3.5-flash-lite' ? 'global' : LOCATION,
    ...(googleAuthOptions.authClient ? { googleAuthOptions } : {}),
  })
}

export async function vertexFetch(path: string, options: RequestInit = {}) {
  const token = await getAccessToken()
  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/${path}`
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })
  if (!res.ok) {
    const errBody = await res.text()
    throw new Error(`Vertex AI API error (${res.status}): ${errBody}`)
  }
  return res.json()
}

export async function vertexUploadFetch(
  path: string,
  metadata: Record<string, unknown>,
  fileBuffer: Buffer,
  mimeType: string,
  fileName: string
) {
  const token = await getAccessToken()
  const boundary = `rag_upload_${Date.now()}_${Math.random().toString(36).slice(2)}`
  const url = `https://${LOCATION}-aiplatform.googleapis.com/upload/v1/${path}`

  const metadataPart =
    `--${boundary}\r\n` +
    `Content-Disposition: form-data; name="metadata"\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n`

  const filePartHeader =
    `--${boundary}\r\n` +
    `Content-Disposition: form-data; name="file"; filename="${fileName}"\r\n` +
    `Content-Type: ${mimeType}\r\n\r\n`

  const closing = `\r\n--${boundary}--`

  const body = Buffer.concat([
    Buffer.from(metadataPart, 'utf-8'),
    Buffer.from(filePartHeader, 'utf-8'),
    fileBuffer,
    Buffer.from(closing, 'utf-8'),
  ])

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'X-Goog-Upload-Protocol': 'multipart',
    },
    body,
  })

  if (!res.ok) {
    const errBody = await res.text()
    throw new Error(`Vertex AI upload error (${res.status}): ${errBody}`)
  }
  return res.json()
}
