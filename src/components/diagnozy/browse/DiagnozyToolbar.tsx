'use client'

import BrowseSearchInput from '@/components/ui/BrowseSearchInput'
import DropdownSelect from '@/components/ui/DropdownSelect'
import { getDiagnozyChapterSelectOptions } from '@/helpers/getDiagnozyChapterSelectOptions'
import { getDiagnozyStatusSelectOptions } from '@/helpers/getDiagnozyStatusSelectOptions'
import { getDiagnozySortSelectOptions } from '@/helpers/getDiagnozySortSelectOptions'
import type {
  DiagnozyBrowseCriteria,
  DiagnozyChapterOption,
  DiagnozySortKey,
  DiagnozyStatusFilter,
} from '@/types/diagnozyTypes'

export default function DiagnozyToolbar({
  criteria,
  chapters,
  onChange,
}: {
  criteria: DiagnozyBrowseCriteria
  chapters: DiagnozyChapterOption[]
  onChange: (patch: Partial<DiagnozyBrowseCriteria>) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2 bg-rose-50/90 py-3 @min-[38rem]:grid-cols-4 @min-[60rem]:sticky @min-[60rem]:top-0 @min-[60rem]:z-20 @min-[60rem]:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))] @min-[60rem]:backdrop-blur-sm">
      <BrowseSearchInput
        value={criteria.search}
        onChange={(search) => onChange({ search })}
        placeholder="Szukaj diagnozy, sekcji, autora…"
        ariaLabel="Szukaj diagnoz"
        className="col-span-full min-w-0 @min-[38rem]:col-span-1"
      />

      <DropdownSelect
        value={criteria.chapter}
        onSelect={(chapter) => onChange({ chapter })}
        options={getDiagnozyChapterSelectOptions(chapters)}
        ariaLabel="Filtruj po rozdziale"
        className="min-w-0"
      />

      <DropdownSelect
        value={criteria.status}
        onSelect={(status) => onChange({ status: status as DiagnozyStatusFilter })}
        options={getDiagnozyStatusSelectOptions()}
        ariaLabel="Filtruj po statusie"
        className="min-w-0"
      />

      <DropdownSelect
        value={criteria.sort}
        onSelect={(sort) => onChange({ sort: sort as DiagnozySortKey })}
        options={getDiagnozySortSelectOptions()}
        ariaLabel="Sortuj"
        className="col-span-full min-w-0 @min-[38rem]:col-span-1"
      />
    </div>
  )
}
