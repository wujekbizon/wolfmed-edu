import Checkbox from '@/components/ui/Checkbox'
import DropdownSelect from '@/components/ui/DropdownSelect'
import Label from '@/components/ui/Label'
import FieldError from '@/components/FieldError'
import { ESSAY_PATIENT_COUNTS } from '@/constants/essay'
import type { EssayFieldProps } from '@/types/essayUiTypes'

const counts = ESSAY_PATIENT_COUNTS.map((count) => ({ value: String(count), label: String(count) }))
const guideOptions = [
  { value: 'none', label: 'Bez przewodnika' },
  { value: 'example', label: 'Użyj danych przykładowego pacjenta' },
  { value: 'blank', label: 'Zostaw puste do ręcznego wypełnienia' },
]

export default function EssayPatientFields({ brief, onChange, state, disabled, id }: EssayFieldProps) {
  return (
    <div className="space-y-3">
      <Checkbox
        checked={Boolean(brief.patientCount)}
        onChange={() => {
          const { patientCount, patientGuide, ...rest } = brief
          onChange(patientCount ? rest : { ...rest, patientCount: 1, patientGuide: 'none' })
        }}
        label="Ustaw liczbę przypadków lub dodaj przewodnik"
      />
      {brief.patientCount && (
        <>
          <Label htmlFor={`${id}-patient-count`} label="Liczba pacjentów" />
          <DropdownSelect id={`${id}-patient-count`} options={counts} value={String(brief.patientCount)} onSelect={(value) => onChange({ ...brief, patientCount: Number(value) })} ariaLabel="Liczba pacjentów" disabled={disabled} />
          <FieldError collapseEmpty name="patientCount" formState={state} />
          <Label htmlFor={`${id}-patient-guide`} label="Przewodnik do gromadzenia danych o pacjencie" />
          <DropdownSelect id={`${id}-patient-guide`} options={guideOptions} value={brief.patientGuide ?? 'none'} onSelect={(value) => onChange({ ...brief, patientGuide: value as NonNullable<typeof brief.patientGuide> })} ariaLabel="Przewodnik do gromadzenia danych o pacjencie" disabled={disabled} />
          <FieldError collapseEmpty name="patientGuide" formState={state} />
        </>
      )}
    </div>
  )
}
