import { EssayCoverSchema, WrittenWorkIdSchema } from '@/server/schema'
import { getWrittenWork } from '@/server/essays/writtenWorkQueries'
import WrittenWorkEditor from './WrittenWorkEditor'
import WrittenWorkModal from './WrittenWorkModal'

export default async function WrittenWorkSection({ userId, workId }: { userId: string; workId: string }) {
  const work = WrittenWorkIdSchema.safeParse(workId).success ? await getWrittenWork(userId, workId) : null

  return (
    <WrittenWorkModal title={work?.title ?? 'Moje prace'}>
      {work
        ? <WrittenWorkEditor key={work.id} id={work.id} initialTitle={work.title} initialContent={JSON.stringify(work.content)} sources={work.sources} cover={EssayCoverSchema.safeParse((work.content as { cover?: unknown } | null)?.cover).data} />
        : <p role="status" className="text-sm text-zinc-200">Praca jest niedostępna.</p>}
    </WrittenWorkModal>
  )
}
