import type { ReactNode } from 'react'

export default function DiagnozaWorkspace({ sidebar, sidebarCollapsed = false, children }: {
  sidebar: ReactNode
  sidebarCollapsed?: boolean
  children: ReactNode
}) {
  return (
    <div className="@container">
      <div className={`grid min-w-0 rounded-2xl border border-[#e5dce9] bg-white shadow-sm motion-safe:@min-[54rem]:transition-[grid-template-columns] motion-safe:@min-[54rem]:duration-300 ${sidebarCollapsed ? '@min-[54rem]:grid-cols-[minmax(0,max(3.5rem,0%))_minmax(0,1fr)]' : '@min-[54rem]:grid-cols-[minmax(0,max(16rem,30%))_minmax(0,1fr)]'}`}>
        <div className="min-w-0 rounded-t-2xl border-b border-[#e5dce9] bg-[#fbf9fc] @min-[54rem]:rounded-tr-none @min-[54rem]:rounded-bl-2xl @min-[54rem]:border-r @min-[54rem]:border-b-0">
          {sidebar}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}
