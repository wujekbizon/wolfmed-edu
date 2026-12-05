import type { Diagnoza } from '@/types/diagnozyTypes'

export default function DiagnozaHeader({ diagnoza }: { diagnoza: Diagnoza }) {
  return (
    <header className="mb-5 rounded-2xl border border-[#e9e1eb] bg-linear-to-r from-white to-[#f3edf8]/65 px-4 py-4 sm:mb-6 sm:px-7 sm:py-5">
      <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="inline-flex shrink-0 items-center rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
          {diagnoza.section}
        </span>
        <span className="min-w-0 wrap-break-word text-xs text-zinc-600">
          {diagnoza.chapter.number}
          {diagnoza.chapter.title ? `. ${diagnoza.chapter.title}` : ''}
        </span>
      </div>
      <h1 className="wrap-break-word text-xl leading-tight font-semibold tracking-tight text-zinc-900 sm:text-3xl">{diagnoza.title}</h1>
    </header>
  )
}
