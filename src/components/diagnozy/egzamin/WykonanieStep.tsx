'use client'

import { useState } from 'react'
import WykonanieInterwencjeList from '@/components/diagnozy/egzamin/WykonanieInterwencjeList'
import WykonanieMannequinPanel from '@/components/diagnozy/egzamin/WykonanieMannequinPanel'
import BodyZonePicker from './BodyZonePicker'
import WykonanieActiveCaption from './WykonanieActiveCaption'
import type { BodyZone, BodyZoneAssignments } from '@/types/diagnozyTypes'

export default function WykonanieStep({
  interwencje,
  zones,
  onAssign,
}: {
  interwencje: string[]
  zones: BodyZoneAssignments
  onAssign: (interwencja: string, zone: BodyZone) => void
}) {
  const [active, setActive] = useState<string | null>(
    interwencje.find((item) => !zones[item]) ?? interwencje[0] ?? null
  )

  if (interwencje.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        Nie zaznaczono żadnych interwencji — wróć do poprzedniego kroku i zaplanuj
        interwencje, aby wykonać je na fantomie.
      </p>
    )
  }

  const assign = (zone: BodyZone) => {
    if (!active) return
    onAssign(active, zone)
    const next = interwencje.find((item) => item !== active && !zones[item])
    setActive(next ?? active)
  }


  const selectedZone = active ? zones[active] ?? null : null

  return (
    <div className="@container">
      <section className="grid min-w-0 overflow-hidden rounded-2xl border border-[#e5dce9] bg-white shadow-sm @min-[52rem]:grid-cols-[minmax(16rem,30%)_minmax(0,1fr)]">
        <WykonanieInterwencjeList interwencje={interwencje} zones={zones} active={active} onSelect={setActive} />
        <div className="min-w-0">
          <WykonanieActiveCaption index={active ? interwencje.indexOf(active) : 0} total={interwencje.length} interwencja={active} assignedZone={selectedZone} />
          <WykonanieMannequinPanel selectedZone={selectedZone} onAssign={assign} />
          <details className="border-t border-[#e5dce9] px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-[#5c456f]">Wybierz obszar z listy</summary>
            <div className="pt-3"><BodyZonePicker assignedZone={selectedZone} onAssign={assign} /></div>
          </details>
        </div>
      </section>
    </div>
  )
}
