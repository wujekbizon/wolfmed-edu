'use client'

import Input from '@/components/ui/Input'
import Label from '@/components/ui/Label'
import DropdownSelect from '@/components/ui/DropdownSelect'
import { Textarea } from '@/components/ui/Textarea'
import FieldError from '@/components/FieldError'
import { ESSAY_COURSES, ESSAY_KINDS, ESSAY_REQUIREMENTS_CHARS } from '@/constants/essay'
import { useEssayResources } from '@/context/EssayResourcesContext'
import type { EssayFieldProps } from '@/types/essayUiTypes'

export default function EssayBriefFields({ brief, onChange, state, disabled, id }: EssayFieldProps) {
  const { courses } = useEssayResources()
  const courseOptions = ESSAY_COURSES.filter((option) => courses.includes(option.value))
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-5">
      <div className="grid gap-4 @md/fields:grid-cols-2">
        <div>
          <Label htmlFor={`${id}-course`} label="Kierunek" />
          <DropdownSelect id={`${id}-course`} options={courseOptions} value={brief.course} onSelect={(course) => onChange({ ...brief, course })} ariaLabel="Kierunek" disabled={disabled} placeholder="Wybierz kierunek" />
          <FieldError collapseEmpty name="course" formState={state} />
        </div>
        <div>
          <Label htmlFor={`${id}-kind`} label="Rodzaj pracy" />
          <DropdownSelect id={`${id}-kind`} options={brief.kind === 'esej' ? [...ESSAY_KINDS, { value: 'esej', label: 'Esej (zapisany szkic)' }] : ESSAY_KINDS} value={brief.kind} onSelect={(kind) => {
            if (kind === 'samoksztalcenie') {
              onChange({ ...brief, kind })
            } else {
              const { patientCount, patientGuide, ...rest } = brief
              onChange({ ...rest, kind })
            }
          }} ariaLabel="Rodzaj pracy" disabled={disabled} />
          <FieldError collapseEmpty name="kind" formState={state} />
        </div>
      </div>
      <div>
        <Label htmlFor={`${id}-topic`} label="Temat pracy" />
        <Input id={`${id}-topic`} value={brief.topic} onChangeHandler={(event) => onChange({ ...brief, topic: event.target.value })} placeholder="Wpisz temat lub tytuł pracy" className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-700" />
        <FieldError collapseEmpty name="topic" formState={state} />
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <Label htmlFor={`${id}-requirements`} label="Wymagania prowadzącego" />
          <span className={`text-xs tabular-nums ${brief.requirements.length > ESSAY_REQUIREMENTS_CHARS ? 'text-rose-700' : 'text-zinc-500'}`}>{brief.requirements.length.toLocaleString('pl-PL')} / {ESSAY_REQUIREMENTS_CHARS.toLocaleString('pl-PL')}</span>
        </div>
        <p id={`${id}-requirements-help`} className="text-xs leading-relaxed text-zinc-600">Wklej wytyczne z dokumentu uczelni, np. wymagany układ, długość, liczbę diagnoz i dane do strony tytułowej. Jeśli praca dotyczy pacjenta, dodaj zanonimizowany opis przypadku.</p>
        <Textarea id={`${id}-requirements`} rows={6} aria-describedby={`${id}-requirements-help`} value={brief.requirements} onChange={(event) => onChange({ ...brief, requirements: event.target.value })} placeholder="Wklej wymagania lub własny plan (opcjonalnie)" />
        <FieldError collapseEmpty name="requirements" formState={state} />
      </div>
      <div>
        <Label htmlFor={`${id}-additional`} label="Dodatkowe informacje (opcjonalnie)" />
        <Textarea id={`${id}-additional`} value={brief.additional} onChange={(event) => onChange({ ...brief, additional: event.target.value })} placeholder="Np. skup się na roli pielęgniarki, około 1000 słów." />
        <FieldError collapseEmpty name="additional" formState={state} />
      </div>
    </fieldset>
  )
}
