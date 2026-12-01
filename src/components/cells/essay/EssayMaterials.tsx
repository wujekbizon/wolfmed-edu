'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, FolderOpen, X } from 'lucide-react'
import { getEssaySourcesAction } from '@/actions/essay-resources'
import { fetchEssayMaterialStatuses } from '@/helpers/fetchEssayMaterialStatuses'
import { ESSAY_MATERIAL_QUERY, ESSAY_MATERIAL_STALE_TIME, ESSAY_MAX_SOURCES } from '@/constants/essay'
import { useEssayResources } from '@/context/EssayResourcesContext'
import Button from '@/components/ui/Button'
import EssayMaterialRow from './EssayMaterialRow'
import EssayNoteRow from './EssayNoteRow'
import type { EssayMaterialsProps } from '@/types/essayUiTypes'

export default function EssayMaterials({ brief, onChange, visible }: EssayMaterialsProps) {
  const { userId } = useEssayResources()
  const [open, setOpen] = useState(false)
  const noteIds = brief.noteIds ?? []
  const count = brief.materialIds.length + noteIds.length
  const atLimit = count >= ESSAY_MAX_SOURCES
  const selection = open ? undefined : {
    materialIds: brief.materialIds.slice(0, ESSAY_MAX_SOURCES),
    noteIds: noteIds.slice(0, Math.max(0, ESSAY_MAX_SOURCES - brief.materialIds.length)),
  }
  const query = useQuery({
    queryKey: [ESSAY_MATERIAL_QUERY, userId, selection ?? 'all'],
    queryFn: () => getEssaySourcesAction(userId, selection),
    enabled: visible && (open || count > 0),
    staleTime: ESSAY_MATERIAL_STALE_TIME,
  })
  const materials = query.data?.materials ?? []
  const notes = query.data?.notes ?? []
  const pendingIds = materials.filter(({ id, ready, indexStatus }) =>
    brief.materialIds.includes(id) && !ready && indexStatus === 'pending').map(({ id }) => id)
  const statuses = useQuery({
    queryKey: [ESSAY_MATERIAL_QUERY, userId, 'status', pendingIds],
    queryFn: ({ signal }) => fetchEssayMaterialStatuses(userId, pendingIds, signal),
    enabled: visible && pendingIds.length > 0,
    refetchInterval: (current) => current.state.data?.some(({ ready, indexStatus }) => !ready && indexStatus === 'pending') ? 4000 : false,
  })
  const toggle = (id: string, field: 'materialIds' | 'noteIds') => {
    const selected = brief[field] ?? []
    if (!selected.includes(id) && atLimit) return
    onChange({ ...brief, [field]: selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id] })
  }
  const materialStatus = (id: string) => statuses.data?.find((item) => item.id === id) ?? materials.find((item) => item.id === id)
  return (
    <section className="min-w-0 space-y-4 wrap-anywhere" aria-label="Źródła pracy">
      <h3 className="font-semibold text-zinc-800">Materiały i notatki do pracy</h3>
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-linear-to-br from-zinc-800 to-zinc-950 p-4 text-sm text-white"><BookOpen className="size-4 shrink-0 text-rose-300" />Baza wiedzy Wolfmed<span className="ml-auto text-xs text-rose-200">W razie potrzeby</span></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => setOpen(!open)} aria-expanded={open}><FolderOpen className="size-4" />Wybierz materiały i notatki</Button>
      </div>
      {(open || count > 0) && <p aria-live="polite" className="text-xs text-zinc-600">Wybrano {count} z {ESSAY_MAX_SOURCES}</p>}
      {query.isError && <p role="alert" className="text-sm text-red-600">Nie udało się pobrać źródeł. <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>Ponów</Button></p>}
      {open && query.isPending && <p role="status" className="text-sm text-zinc-500">Pobieranie źródeł...</p>}
      {open && query.data && <div className="space-y-2">
        <h4 className="text-sm font-medium text-zinc-700">Pliki</h4>
        {!materials.length && <p className="text-sm text-zinc-500">Zapisane materiały pojawią się tutaj.</p>}
        {materials.map((material) => {
          const selected = brief.materialIds.includes(material.id)
          return <EssayMaterialRow key={material.id} material={materialStatus(material.id) ?? material} course={brief.course} selected={selected} disabled={atLimit && !selected} onToggle={() => toggle(material.id, 'materialIds')} />
        })}
        <h4 className="pt-3 text-sm font-medium text-zinc-700">Notatki</h4>
        {!notes.length && <p className="text-sm text-zinc-500">Zapisane notatki pojawią się tutaj.</p>}
        {notes.map((note) => {
          const selected = noteIds.includes(note.id)
          return <EssayNoteRow key={note.id} note={note} selected={selected} disabled={atLimit && !selected} onToggle={() => toggle(note.id, 'noteIds')} />
        })}
      </div>}
      {brief.materialIds.filter((id) => !open || !materials.some((item) => item.id === id)).map((id) => {
        const material = materialStatus(id)
        return <div key={id} className="flex items-center gap-2 rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
          <span className="min-w-0 flex-1 break-words">{material?.title ?? (query.isFetching ? 'Pobieranie materiału...' : 'Materiał niedostępny')}{material && !material.ready && (material.indexStatus === 'pending' ? ' · przygotowywanie...' : ' · wymaga przygotowania')}</span>
          <Button variant="ghost" size="sm" onClick={() => toggle(id, 'materialIds')} aria-label="Usuń materiał z pracy"><X className="size-4" /></Button>
        </div>
      })}
      {noteIds.filter((id) => !open || !notes.some((item) => item.id === id)).map((id) => {
        const note = notes.find((item) => item.id === id)
        return (
          <div key={id} className="flex items-center gap-2 rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
            <span className="min-w-0 flex-1 break-words">
              {note?.title ?? (query.isFetching ? 'Pobieranie notatki...' : 'Notatka niedostępna')} · notatka
            </span>
            <Button variant="ghost" size="sm" onClick={() => toggle(id, 'noteIds')} aria-label="Usuń notatkę z pracy"><X className="size-4" /></Button>
          </div>
        )
      })}
    </section>
  )
}
