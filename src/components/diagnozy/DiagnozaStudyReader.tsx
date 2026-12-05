'use client'

import { useId, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import StudySection from './StudySection'
import DiagnozaWorkspace from './DiagnozaWorkspace'
import type { DiagnozaStudySection } from '@/types/diagnozyTypes'

export default function DiagnozaStudyReader({ sections }: { sections: DiagnozaStudySection[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const headingId = useId()
  const activeSection = sections[activeIndex] ?? sections[0]
  if (!activeSection) return null
  return (
    <DiagnozaWorkspace sidebar={
      <nav aria-label="Sekcje diagnozy">
        <p className="px-4 py-4 text-sm font-semibold text-zinc-800">Sekcje diagnozy</p>
        <div className="grid grid-cols-1 @min-[16rem]:grid-cols-2 @min-[54rem]:grid-cols-1">
          {sections.map(({ title }, index) => (
            <button key={title} type="button" aria-current={index === activeIndex} onClick={() => setActiveIndex(index)} className="flex min-h-11 min-w-0 cursor-pointer items-center justify-between gap-2 border-t border-l-4 border-t-[#e9e3ed] border-l-transparent px-3 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-[#f3edf8] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#725585] aria-[current=true]:border-l-[#a98ac0] aria-[current=true]:bg-[#efe8f4] lg:px-4 lg:py-3 lg:text-sm">
              {title}<ChevronRight aria-hidden="true" size={15} className="hidden shrink-0 text-[#725585] lg:block" />
            </button>
          ))}
        </div>
      </nav>
    }>
      <StudySection id={headingId} title={activeSection.title}>{activeSection.content}</StudySection>
    </DiagnozaWorkspace>
  )
}
