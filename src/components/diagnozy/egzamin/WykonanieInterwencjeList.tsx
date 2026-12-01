'use client'

import { useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { BODY_ZONE_LABELS } from '@/types/diagnozyTypes'
import type { BodyZoneAssignments } from '@/types/diagnozyTypes'

export default function WykonanieInterwencjeList({
  interwencje,
  zones,
  active,
  onSelect,
}: {
  interwencje: string[]
  zones: BodyZoneAssignments
  active: string | null
  onSelect: (interwencja: string) => void
}) {

  const [expanded, setExpanded] = useState(false)
  const listId = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const count = interwencje.filter(item => zones[item]).length
  const heading = `Interwencje · ${count}/${interwencje.length}`
  return (
    <aside className="min-w-0 border-b border-[#e5dce9] bg-[#fbf9fc] @min-[52rem]:border-r @min-[52rem]:border-b-0">
      <button ref={toggle} type="button" aria-label="Lista interwencji" aria-expanded={expanded} aria-controls={listId} onClick={() => setExpanded(!expanded)} className="flex w-full items-center justify-between p-4 text-sm font-semibold @min-[52rem]:hidden">
        {heading}<ChevronDown size={16} aria-hidden />
      </button>
      <h3 className="hidden p-4 text-sm font-semibold @min-[52rem]:block">{heading}</h3>
      <div id={listId} className={expanded ? 'block max-h-56 overflow-y-auto @min-[52rem]:max-h-none' : 'hidden @min-[52rem]:block'}>
        {interwencje.map((item, index) => (
          <button key={item} type="button" title={item} aria-pressed={active === item}
            onClick={() => {
              onSelect(item)
              if (expanded) toggle.current?.focus()
              setExpanded(false)
            }}
            className="flex w-full items-baseline gap-3 border-t border-l-4 border-t-[#e9e3ed] border-l-transparent px-4 py-3 text-left hover:bg-purple-50 focus-visible:outline-offset-[-3px] aria-pressed:border-l-[#a98ac0] aria-pressed:bg-[#efe8f4]">
            <span className="text-xs tabular-nums text-[#6d577c]">{index + 1}</span>
            <span className="min-w-0 break-words text-sm text-zinc-800">
              {item}
              <span className="mt-1 flex items-center gap-1 text-xs text-zinc-600">
                {zones[item] && <Check size={13} aria-hidden />}
                {zones[item] ? BODY_ZONE_LABELS[zones[item]] : 'Do przypisania'}
              </span>
            </span>
          </button>
        ))}
      </div>
    </aside>
  )
}
