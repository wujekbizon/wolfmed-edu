'use client'

import { useActionState, useId, useState } from 'react'
import { updateWrittenWorkAction } from '@/actions/written-works'
import { EMPTY_FORM_STATE } from '@/constants/formState'
import { useToastMessage } from '@/hooks/useToastMessage'
import type { WrittenWorkEditorProps } from '@/types/essayUiTypes'
import Button from './ui/Button'
import Input from './ui/Input'
import Label from './ui/Label'
import FieldError from './FieldError'
import Editor from './editor/Editor'
import EssayDownload from './cells/essay/EssayDownload'
import EssaySources from './cells/essay/EssaySources'
import DeleteWrittenWork from './DeleteWrittenWork'
import styles from './WrittenWorkModal.module.css'

export default function WrittenWorkEditor({ id, initialTitle, initialContent, sources, cover }: WrittenWorkEditorProps) {
  const [state, action, pending] = useActionState(updateWrittenWorkAction, EMPTY_FORM_STATE)
  const fallback = useToastMessage(state)
  const titleId = useId()
  const formId = useId()
  const [title, setTitle] = useState(initialTitle)
  const [content, setContent] = useState(initialContent)

  return (
    <section className={`${styles.document} min-w-0 gap-4 rounded-2xl border border-zinc-200 bg-white p-3 sm:p-5`}>
      <form id={formId} action={action}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="content" value={content} />
        <Label htmlFor={titleId} label="Tytuł pracy" />
        <Input id={titleId} name="title" value={title} onChangeHandler={(event) => setTitle(event.target.value)} className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-800" />
        <FieldError collapseEmpty name="title" formState={state} />
        <FieldError collapseEmpty name="content" formState={state} />
        {fallback}
      </form>
      <div className={`${styles.editor} min-w-0`}>
        <Editor initialContent={initialContent} enableTables onChange={(editor) => setContent(JSON.stringify(editor.toJSON()))} />
      </div>
      <div className="flex flex-wrap items-start gap-3">
        <Button type="submit" form={formId} disabled={pending}>{pending ? 'Zapisywanie...' : 'Zapisz zmiany'}</Button>
        <EssayDownload topic={title} editorContent={content} sources={sources} cover={cover} />
        <DeleteWrittenWork id={id} disabled={pending} />
      </div>
      <EssaySources sources={sources} />
    </section>
  )
}
