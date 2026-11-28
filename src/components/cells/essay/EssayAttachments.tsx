'use client'

import { useRef } from 'react'
import { Paperclip, X } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { ESSAY_ATTACHMENT_ACCEPT, ESSAY_ATTACHMENT_MAX_FILES } from '@/constants/essay'
import type { EssayAttachmentsProps } from '@/types/essayUiTypes'

export default function EssayAttachments({ files, onChange, selectedForm, onSelectForm, disabled }: EssayAttachmentsProps) {
  const picker = useRef<HTMLInputElement>(null)
  return (
    <div className="space-y-2">
      <Input type="file" multiple accept={ESSAY_ATTACHMENT_ACCEPT} inputRef={picker} className="hidden" disabled={disabled} onChangeHandler={(event) => {
        onChange([...files, ...Array.from(event.target.files ?? [])])
        event.target.value = ''
      }} />
      <Button variant="secondary" size="sm" disabled={disabled} onClick={() => picker.current?.click()}><Paperclip className="size-4" />Dodaj pliki do tej pracy</Button>
      <p className="text-xs text-zinc-600">PDF, TXT lub DOCX. Do {ESSAY_ATTACHMENT_MAX_FILES} plików i 1 MB łącznie. Wybór znika po odświeżeniu lub opuszczeniu planszy.</p>
      {files.length > 0 && <ul aria-label="Załączniki do tej pracy" className="space-y-1">
        {files.map((file, index) => (
          <li key={`${file.name}-${file.lastModified}-${index}`} className="flex flex-wrap items-center gap-2 rounded-lg bg-zinc-50 px-3 py-1 text-sm text-zinc-700">
            <span className="min-w-0 flex-1 wrap-anywhere">{file.name}</span>
            {/\.docx$/i.test(file.name) && (
              <Button size="sm" variant={selectedForm === file ? 'softAccent' : 'ghost'} disabled={disabled}
                aria-pressed={selectedForm === file} onClick={() => onSelectForm(selectedForm === file ? null : file)}>
                Wypełnij jako formularz
              </Button>
            )}
            <Button variant="ghost" size="sm" disabled={disabled} onClick={() => onChange(files.filter((_, position) => position !== index))} aria-label={`Usuń załącznik ${file.name}`}><X className="size-4" /></Button>
          </li>
        ))}
      </ul>}
    </div>
  )
}
