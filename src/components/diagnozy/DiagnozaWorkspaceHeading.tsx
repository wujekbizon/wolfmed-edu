import type { ReactNode } from 'react'

export default function DiagnozaWorkspaceHeading({ id, title, children }: {
  id: string
  title: string
  children?: ReactNode
}) {
  return (
    <header className="shrink-0 border-b border-[#e5dce9] bg-linear-to-r from-white to-[#f3edf8] px-5 py-5 sm:px-8 @min-[54rem]:rounded-tr-2xl">
      <h2 id={id} className="text-xl font-semibold tracking-tight text-zinc-800 sm:text-2xl">{title}</h2>
      {children}
    </header>
  )
}
