import { auth } from '@clerk/nextjs/server'
import { getUserEnrollments } from '@/server/queries'
import { getEssayMaterialSummaries } from '@/server/essays/getEssayMaterialSummaries'
import { EssayMaterialStatusIdsSchema } from '@/server/schema'

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' }
  try {
    const { userId } = await auth()
    const params = new URL(request.url).searchParams
    if (!userId || params.get('userId') !== userId) {
      return Response.json({ message: 'Zaloguj się ponownie.' }, { status: 401, headers })
    }
    const ids = EssayMaterialStatusIdsSchema.safeParse(params.getAll('materialId'))
    if (!ids.success) {
      return Response.json({ message: 'Nieprawidłowa lista materiałów.' }, { status: 400, headers })
    }
    if (!(await getUserEnrollments(userId)).length) {
      return Response.json({ message: 'Wymagany jest dostęp do kursu.' }, { status: 403, headers })
    }
    return Response.json(await getEssayMaterialSummaries(userId, ids.data), { headers })
  } catch (error) {
    console.error('[essay] Material status refresh failed', error)
    return Response.json({ message: 'Nie udało się odświeżyć stanu materiałów.' }, { status: 500, headers })
  }
}
