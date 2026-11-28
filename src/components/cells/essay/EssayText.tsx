'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { WRITTEN_WORK_PREVIEW_URL } from '@/constants/essay'
import Editor from '@/components/editor/Editor'
import Card from '@/components/ui/Card'
import { useCellsStore } from '@/store/useCellsStore'
import { getLexicalContent } from '@/helpers/getLexicalContent'
import EssayDownload from './EssayDownload'
import EssaySources from './EssaySources'
import type { EssayDocumentProps } from '@/types/essayUiTypes'

export default function EssayText({ draft, onChange }: EssayDocumentProps) {
  const version = useCellsStore((state) => state.serverVersion)
  const words = useMemo(() => {
    const text = getLexicalContent(draft.editorContent).trim()
    return text ? text.split(/\s+/).length : 0
  }, [draft.editorContent])
  if (!draft.editorContent) return (
    <Card className="grid min-h-48 place-items-center p-4 text-center">
      <p className="text-sm text-zinc-600">Uzupełnij wymagania i wybierz „Napisz pracę”.</p>
    </Card>
  )
  return (
    <div className="min-w-0 space-y-4 rounded-2xl border border-zinc-200/70 bg-white p-3 shadow-sm @md:p-6">
      <p className="text-xs text-zinc-500">Edytuj tekst przed pobraniem. Zmiany zapiszesz przyciskiem zapisu planszy.</p>
      <div className="h-[clamp(18rem,60dvh,40rem)] min-w-0 [&_[contenteditable]]:mx-auto [&_[contenteditable]]:max-w-[85ch]">
        <Editor key={`${draft.documentId}:${version}`} initialContent={draft.editorContent} enableTables onChange={(editor) => onChange(JSON.stringify(editor.toJSON()))} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="mr-auto text-xs text-zinc-500">{words} słów</span>
        {draft.savedInLibrary && <Link href={`${WRITTEN_WORK_PREVIEW_URL}${encodeURIComponent(draft.documentId)}`} prefetch={false} scroll={false} className="text-sm font-medium text-rose-700 hover:underline">Otwórz w Bibliotece</Link>}
        <EssayDownload topic={draft.documentTopic || draft.brief.topic} editorContent={draft.editorContent} sources={draft.sources} cover={draft.cover} />
      </div>
      <EssaySources sources={draft.sources} />
    </div>
  )
}
