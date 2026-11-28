'use client'

import { useActionState, useRef } from 'react'
import { LoaderCircle, Trash2 } from 'lucide-react'
import { deleteWrittenWorkAction } from '@/actions/written-works'
import { EMPTY_FORM_STATE } from '@/constants/formState'
import { useToastMessage } from '@/hooks/useToastMessage'
import { useConfirmModalStore } from '@/store/useConfirmModalStore'
import type { DeleteWrittenWorkProps } from '@/types/essayUiTypes'
import Button from './ui/Button'

export default function DeleteWrittenWork({ id, title, disabled, iconOnly }: DeleteWrittenWorkProps) {
  const [state, action, pending] = useActionState(deleteWrittenWorkAction, EMPTY_FORM_STATE)
  const fallback = useToastMessage(state)
  const form = useRef<HTMLFormElement>(null)
  const openConfirm = useConfirmModalStore((store) => store.openConfirmModal)

  return (
    <form ref={form} action={action}>
      <input type="hidden" name="id" value={id} />
      <Button variant="ghost" size={iconOnly ? 'sm' : 'md'} shape="soft" className={iconOnly ? 'hover:bg-red-50 hover:text-red-600' : undefined} aria-label={title ? `Usuń pracę: ${title}` : 'Usuń pracę'} disabled={disabled || pending} onClick={() => openConfirm({
        title: 'Usunąć pracę?',
        message: title ? `„${title}” zostanie usunięta z Biblioteki.` : 'Praca zostanie usunięta z Biblioteki.',
        confirmLabel: 'Usuń',
        cancelLabel: 'Anuluj',
        onConfirm: () => form.current?.requestSubmit(),
      })}>
        {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
        {!iconOnly && (pending ? 'Usuwanie...' : 'Usuń pracę')}
      </Button>
      {fallback}
    </form>
  )
}
