'use client'

import { useId, useState, type ReactNode } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import Button from '@/components/ui/Button'
import DiagnozaWorkspace from '@/components/diagnozy/DiagnozaWorkspace'

export default function WypelnijWorkspace({ caseText, children }: {
  caseText: string
  children: ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)
  const caseId = useId()
  const label = collapsed ? 'Pokaż opis przypadku' : 'Ukryj opis przypadku'
  const HorizontalChevron = collapsed ? ChevronRight : ChevronLeft
  const VerticalChevron = collapsed ? ChevronDown : ChevronUp

  return (
    <DiagnozaWorkspace sidebarCollapsed={collapsed} sidebar={
      <aside aria-label="Opis przypadku">
        <div className={`flex min-h-14 items-center gap-2 ${collapsed ? 'justify-center' : 'justify-between px-4'}`}>
          <h2 hidden={collapsed} className="text-sm font-semibold text-zinc-800">Opis przypadku</h2>
          <Button variant="ghost" size="sm" className="size-[38px] shrink-0 border border-[#e5dfea] bg-white/60 px-0 text-[#76528b] hover:bg-[#f1ebf7]"
            aria-label={label} title={label} aria-controls={caseId} aria-expanded={!collapsed}
            onClick={() => setCollapsed(previous => !previous)}>
            <HorizontalChevron size={18} aria-hidden="true" className="hidden @min-[54rem]:block" />
            <VerticalChevron size={18} aria-hidden="true" className="@min-[54rem]:hidden" />
          </Button>
        </div>
        <p id={caseId} hidden={collapsed} className="border-t border-[#e5dce9] px-4 py-4 text-sm leading-relaxed text-zinc-600">
          {caseText}
        </p>
      </aside>
    }>
      {children}
    </DiagnozaWorkspace>
  )
}
