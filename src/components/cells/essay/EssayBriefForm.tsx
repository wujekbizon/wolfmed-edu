'use client'

import { useId } from 'react'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useEssayResources } from '@/context/EssayResourcesContext'
import Button from '@/components/ui/Button'
import FieldError from '@/components/FieldError'
import EssayBriefFields from './EssayBriefFields'
import EssayMaterials from './EssayMaterials'
import type { EssayBriefFormProps } from '@/types/essayUiTypes'

export default function EssayBriefForm({ draft, onChange, attachments, input, visible, state, action, pending }: EssayBriefFormProps) {
  const id = useId()
  const { courses } = useEssayResources()
  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex flex-nowrap gap-4 overflow-x-auto pb-1 [--card-height:clamp(14rem,calc(100cqh-12rem),48rem)] @3xl:gap-5">
        <form id={id} action={action} className="@container/fields h-(--card-height) min-w-64 flex-[2_1_0] overflow-y-auto rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-sm @md:p-6">
          <input type="hidden" name="draft" value={JSON.stringify(draft)} />
          <input type="hidden" name="input" value={input} />
          <EssayBriefFields brief={draft.brief} onChange={onChange} state={state} disabled={pending} id={id} />
        </form>
        <fieldset disabled={pending} className="h-(--card-height) min-w-[17rem] flex-1 space-y-5 overflow-y-auto rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-sm @md:p-6">
          <EssayMaterials brief={draft.brief} onChange={onChange} visible={visible} />
          {attachments}
          <FieldError collapseEmpty name="attachments" formState={state} />
          <FieldError collapseEmpty name="materialIds" formState={state} />
          <FieldError collapseEmpty name="noteIds" formState={state} />
        </fieldset>
      </div>
      {!courses.length && <p className="text-sm text-zinc-600">Generowanie pracy wymaga Premium dla Pielęgniarstwa lub Opiekuna medycznego.</p>}
      <div className="flex flex-col gap-2 border-t border-rose-100 pt-4 @sm:flex-row @sm:justify-end">
        <Button type="submit" form={id} disabled={pending || !courses.length} variant="coral" shape="soft" size="md">
          {pending ? <><LoaderCircle className="size-4 animate-spin" />Pisanie...</> : <>Napisz pracę<ArrowRight className="size-4" /></>}
        </Button>
      </div>
    </div>
  )
}
