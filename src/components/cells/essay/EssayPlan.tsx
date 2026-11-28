'use client'

import { nanoid } from 'nanoid'
import { ArrowLeft, ArrowRight, LoaderCircle, Plus } from 'lucide-react'
import { ESSAY_DEFAULT_PLAN_TITLES, ESSAY_MAX_SECTIONS } from '@/constants/essay'
import { useEssayResources } from '@/context/EssayResourcesContext'
import Button from '@/components/ui/Button'
import FormError from '@/components/FormError'
import FieldError from '@/components/FieldError'
import EssaySectionRow from './EssaySectionRow'
import type { EssayPlanFormProps } from '@/types/essayUiTypes'

export default function EssayPlan({ draft, onChange, onBack, input, state, action, pending }: EssayPlanFormProps) {
  const { courses } = useEssayResources()
  const hasRubric = Boolean(draft.brief.requirements.trim())
  const titles = draft.brief.kind === 'samoksztalcenie' ? ESSAY_DEFAULT_PLAN_TITLES.samoksztalcenie : ESSAY_DEFAULT_PLAN_TITLES.referat
  const sections = draft.sections.length || hasRubric
    ? draft.sections
    : titles.map((title, index) => ({ id: `template-${index + 1}`, title, description: '', words: 0 }))
  const move = (index: number, offset: number) => {
    const next = [...sections]
    const [section] = next.splice(index, 1)
    if (section) next.splice(index + offset, 0, section)
    onChange(next)
  }
  return (
    <form action={action} className="min-w-0 space-y-4 rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-sm @md:p-6">
      <input type="hidden" name="draft" value={JSON.stringify({ ...draft, sections })} />
      <input type="hidden" name="input" value={input} />
      <div>
        <h3 className="wrap-anywhere text-base font-semibold text-zinc-800">{draft.brief.topic || 'Plan pracy'}</h3>
        <p className="mt-1 text-sm text-zinc-700">Plan jest opcjonalny. W zakładce Wymagania możesz od razu wybrać „Napisz pracę”.</p>
        <p className="mt-1 text-xs text-zinc-500">{sections.length
          ? 'Jeśli chcesz, dostosuj tytuły, zakres lub kolejność części. Wymagania prowadzącego mają pierwszeństwo.'
          : 'Układ pracy powstanie na podstawie wymagań. Jeśli chcesz, dodaj własne części.'}</p>
      </div>
      <div>{sections.map((section, index) => (
        <EssaySectionRow key={section.id} section={section} index={index} count={sections.length} disabled={pending}
          onChange={(next) => onChange(sections.map((item) => item.id === section.id ? next : item))}
          onMove={(offset) => move(index, offset)} onRemove={() => onChange(sections.filter((item) => item.id !== section.id))} />
      ))}</div>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" size="sm" disabled={pending || sections.length >= ESSAY_MAX_SECTIONS} onClick={() => onChange([...sections, { id: nanoid(), title: 'Nowa część', description: '', words: 0 }])}><Plus className="size-4" />Dodaj część</Button>
        {draft.sections.length > 0 && <Button variant="ghost" size="sm" disabled={pending} onClick={() => onChange([])}>Przywróć domyślny plan</Button>}
      </div>
      <FormError formState={state} />
      <FieldError collapseEmpty name="attachments" formState={state} />
      <div className="flex flex-col gap-2 border-t border-rose-100 pt-4 @sm:flex-row @sm:justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="size-4" />Wróć do wymagań</Button>
        <Button type="submit" variant="coral" shape="soft" disabled={pending || !courses.length}>
          {pending ? <><LoaderCircle className="size-4 animate-spin" />Pisanie...</> : <>Napisz pracę<ArrowRight className="size-4" /></>}
        </Button>
      </div>
    </form>
  )
}
