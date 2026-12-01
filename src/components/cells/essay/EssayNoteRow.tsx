import Checkbox from '@/components/ui/Checkbox'
import LinkButton from '@/components/ui/LinkButton'
import type { EssayNoteRowProps } from '@/types/essayUiTypes'

export default function EssayNoteRow({ note, selected, disabled, onToggle }: EssayNoteRowProps) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50/50 p-2">
      <Checkbox checked={selected} disabled={disabled} onChange={onToggle} label={note.title} />
      <div className="space-y-1 px-3 pb-2">
        <LinkButton href={`/panel/nauka/notatki/${note.id}`} target="_blank" rel="noopener noreferrer" variant="ghost" size="sm">
          Otwórz notatkę
        </LinkButton>
      </div>
    </div>
  )
}
