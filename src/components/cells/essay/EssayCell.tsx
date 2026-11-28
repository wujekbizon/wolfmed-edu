'use client'

import { useActionState, useContext, useEffect, useRef, useState } from 'react'
import { FilePenLine } from 'lucide-react'
import { generateEssayAction } from '@/actions/essay-generate'
import { EMPTY_FORM_STATE } from '@/constants/formState'
import { useEssayCell } from '@/hooks/useEssayCell'
import { useEssayActionResult } from '@/hooks/useEssayActionResult'
import { useToastMessage } from '@/hooks/useToastMessage'
import { useCellsStore } from '@/store/useCellsStore'
import { ESSAY_ATTACHMENT_FIELD, ESSAY_FORM_ATTACHMENT_FIELD, ESSAY_TABS } from '@/constants/essay'
import TabNavigation from '@/components/ui/TabNavigation'
import TabPanel from '@/components/ui/TabPanel'
import ResizableComponent from '@/components/Resizable'
import EssayBriefForm from './EssayBriefForm'
import EssayAttachments from './EssayAttachments'
import EssayPlan from './EssayPlan'
import EssayText from './EssayText'
import type { EssayCellProps } from '@/types/essayUiTypes'
import type { EssayStep } from '@/types/essayTypes'
import type { FormState } from '@/types/actionTypes'
import { CellWorkspaceVisibleContext } from '@/context/CellEditorsMountContext'

export default function EssayCell({ cell }: EssayCellProps) {
  const { draft, step, setStep, update, applyResult } = useEssayCell(cell)
  const [files, setFiles] = useState<File[]>([])
  const [selectedForm, setSelectedForm] = useState<File | null>(null)
  const workspaceVisible = useContext(CellWorkspaceVisibleContext)
  if (!workspaceVisible && files.length) {
    setFiles([])
    setSelectedForm(null)
  }
  useEffect(() => {
    const clearRestoredFiles = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setFiles([])
        setSelectedForm(null)
      }
    }
    window.addEventListener('pageshow', clearRestoredFiles)
    return () => window.removeEventListener('pageshow', clearRestoredFiles)
  }, [])
  const changeFiles = (next: File[]) => {
    setFiles(next)
    if (selectedForm && !next.includes(selectedForm)) setSelectedForm(null)
  }
  const [state, action, pending] = useActionState<FormState, FormData>((previous, data) => {
    if (workspaceVisible) {
      for (const file of files) data.append(ESSAY_ATTACHMENT_FIELD, file)
      const index = selectedForm ? files.indexOf(selectedForm) : -1
      if (index >= 0) data.set(ESSAY_FORM_ATTACHMENT_FIELD, String(index))
    }
    return generateEssayAction(previous, data)
  }, EMPTY_FORM_STATE)
  const fallback = useToastMessage(state)
  useEssayActionResult(state, applyResult)
  const saving = useCellsStore((state) => state.saving)
  const heading = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef(step)
  useEffect(() => {
    if (previousStep.current !== step) heading.current?.focus()
    previousStep.current = step
  }, [step])
  if (!draft) return <p role="alert" className="rounded-lg bg-white p-5 text-sm text-red-600">Nie udało się odczytać szkicu. Zachowano jego dane. Przywróć poprawną wersję przez synchronizację planszy.</p>
  const id = `essay-${cell.id}`
  const form = { draft, input: cell.content, state, action, pending }
  return (
    <ResizableComponent direction="vertical">
      <div className="@container-size h-full min-h-0 min-w-0 overflow-y-auto rounded-xl border border-zinc-200 bg-[#fcf8f7]">
        <div className="w-full min-w-0 space-y-5 p-3 @md:p-5 @4xl:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 ref={heading} tabIndex={-1} className="flex items-center gap-2 text-lg font-semibold text-zinc-800 outline-none"><FilePenLine className="size-5 text-rose-400" />Praca pisemna</h2>
            <span aria-live="polite" className="text-xs text-zinc-500">{saving && 'Zapisywanie planszy...'}</span>
          </div>
          <div className="w-full rounded-2xl bg-white @md:max-w-md [&_[role=tab]]:wrap-anywhere [&_[role=tab]]:px-2! [&_[role=tab]>.absolute]:ring-0 [&_[role=tablist]]:p-1.5!">
            <TabNavigation id={id} label="Zakładki pracy pisemnej" options={ESSAY_TABS} active={step} onChange={(value) => setStep(value as EssayStep)} variant="pills" />
          </div>
          {fallback}
          {draft.gaps.length > 0 && (
            <ul role="alert" className="list-disc space-y-2 rounded-lg bg-amber-50 py-4 pl-8 pr-4 text-sm text-amber-900">
              {step === 'text' && draft.editorContent && <li>Nie utworzono nowej wersji. Poniżej jest poprzednia treść.</li>}
              {draft.gaps.map((gap, index) => <li key={index}>{gap}</li>)}
            </ul>
          )}
          <TabPanel id={id} tabId="brief" active={step === 'brief'}>
            <EssayBriefForm {...form} attachments={<EssayAttachments files={files} onChange={changeFiles} selectedForm={selectedForm} onSelectForm={setSelectedForm} disabled={pending} />} onChange={(brief) => update({ brief, gaps: [] })} onPlan={() => setStep('plan')} visible={workspaceVisible && step === 'brief'} />
          </TabPanel>
          <TabPanel id={id} tabId="plan" active={step === 'plan'}>
            <EssayPlan {...form} onChange={(sections) => update({ sections, gaps: [] })} onBack={() => setStep('brief')} />
          </TabPanel>
          <TabPanel id={id} tabId="text" active={step === 'text'}>
            {step === 'text' && <EssayText draft={draft} onChange={(editorContent) => update({ editorContent })} />}
          </TabPanel>
        </div>
      </div>
    </ResizableComponent>
  )
}
