import { listWrittenWorks } from '@/server/essays/writtenWorkQueries'
import WrittenWorksList from './WrittenWorksList'

export default async function NaukaWrittenWorksSection({ userId }: { userId: string }) {
  const works = await listWrittenWorks(userId)

  return <WrittenWorksList works={works} />
}
