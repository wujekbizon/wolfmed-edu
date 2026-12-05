import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import type { DiagnozaListItem } from '@/types/diagnozyTypes'

export default function DiagnozaCard({
  diagnoza,
  completed,
}: {
  diagnoza: DiagnozaListItem
  completed: boolean
}) {
  return (
    <Link
      href={`/panel/diagnozy/${diagnoza.slug}`}
      className="group relative border border-[#e5dce9] bg-white flex flex-col p-4 rounded-2xl shadow-sm hover:border-[#cbb9dc] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#f3edf8] text-[#5c456f]">
          {diagnoza.section}
        </span>
        {completed && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Ukończone
          </span>
        )}
      </div>

      <h3 className="text-base font-bold text-zinc-800 mb-2 line-clamp-2 leading-tight break-words">
        {diagnoza.title}
      </h3>

      <p className="text-xs text-zinc-500 line-clamp-3 mb-4 break-words">{diagnoza.definicjaSnippet}…</p>

      <div className="mt-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 group-hover:text-zinc-900 bg-zinc-100 group-hover:bg-zinc-200 px-3 py-1.5 rounded-full transition-all shrink-0">
          Otwórz
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  )
}
