import { redirect } from 'next/navigation'
import { WRITTEN_WORK_PREVIEW_URL } from '@/constants/essay'

export const dynamic = 'force-dynamic'

export default async function WrittenWorkPage({ params }: { params: Promise<{ workId: string }> }) {
  const { workId } = await params
  redirect(`${WRITTEN_WORK_PREVIEW_URL}${encodeURIComponent(workId)}`)
}
