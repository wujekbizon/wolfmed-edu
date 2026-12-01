import Link from 'next/link'
import { ESSAY_COURSES, ESSAY_KINDS, WRITTEN_WORK_PREVIEW_URL } from '@/constants/essay'
import { formatDate } from '@/helpers/formatDate'
import type { WrittenWorkSummary } from '@/types/essayTypes'
import DeleteWrittenWork from './DeleteWrittenWork'

export default function WrittenWorksList({ works }: { works: WrittenWorkSummary[] }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-zinc-800">Moje prace</h2>
      {works.length === 0 ? (
        <p className="text-sm text-zinc-600">Prace wygenerowane w Pracowni AI pojawią się tutaj automatycznie.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((work) => (
            <li key={work.id} className="relative">
              <Link href={`${WRITTEN_WORK_PREVIEW_URL}${work.id}`} prefetch={false} scroll={false} className="block h-full rounded-xl border border-zinc-200 bg-zinc-50 p-4 pr-16 hover:border-rose-300">
                <h3 className="break-words font-semibold text-zinc-800">{work.title}</h3>
                <p className="mt-2 text-sm text-zinc-600">{ESSAY_KINDS.find(({ value }) => value === work.kind)?.label ?? 'Esej'} · {ESSAY_COURSES.find(({ value }) => value === work.course)?.label ?? work.course}</p>
                <p className="mt-2 text-xs text-zinc-500">Aktualizacja {formatDate(work.updatedAt.toISOString())}</p>
              </Link>
              <div className="absolute right-2 top-2">
                <DeleteWrittenWork id={work.id} title={work.title} iconOnly />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
