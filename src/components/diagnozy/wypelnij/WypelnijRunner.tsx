'use client'

import { useId } from 'react'
import { useWypelnijForm } from '@/hooks/useWypelnijForm'
import DiagnozaWorkspaceHeading from '@/components/diagnozy/DiagnozaWorkspaceHeading'
import WypelnijWorkspace from '@/components/diagnozy/wypelnij/WypelnijWorkspace'
import WypelnijGuide from '@/components/diagnozy/wypelnij/WypelnijGuide'
import WypelnijComplete from '@/components/diagnozy/wypelnij/WypelnijComplete'
import type { Diagnoza, DiagnozaFormulation } from '@/types/diagnozyTypes'

export default function WypelnijRunner({
  diagnoza,
  formulations,
  alreadyCompleted,
}: {
  diagnoza: Diagnoza
  formulations: DiagnozaFormulation[]
  alreadyCompleted: boolean
}) {
  const form = useWypelnijForm(diagnoza, alreadyCompleted)
  const headingId = useId()

  const incomplete =
    !form.chosenSlug ||
    form.cele.length === 0 ||
    form.interwencje.length === 0 ||
    !form.ocena

  return (
    <WypelnijWorkspace caseText={diagnoza.opisPrzypadku}>
      <section aria-labelledby={headingId} className="flex h-full flex-col">
        <DiagnozaWorkspaceHeading id={headingId} title="Przewodnik procesu pielęgnowania">
          <p className="mt-2 text-sm text-zinc-600">
            Postaw diagnozę, a następnie uzupełnij kolejne pola, dodając pozycje z list.
          </p>
        </DiagnozaWorkspaceHeading>
        <div className="px-3 py-4 sm:px-6">
          <WypelnijGuide form={form} formulations={formulations} />
        </div>
        <footer className="mt-auto rounded-b-2xl border-t border-[#e5dce9] bg-[#fbf9fc] px-5 py-4 sm:px-8 @min-[54rem]:rounded-bl-none">
          <WypelnijComplete
            completed={form.completed}
            submitting={form.submitting}
            disabled={incomplete}
            onComplete={form.complete}
            onPracticeAgain={form.practiceAgain}
          />
        </footer>
      </section>
    </WypelnijWorkspace>
  )
}
