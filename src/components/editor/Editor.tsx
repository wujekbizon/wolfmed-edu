'use client'

import { useEffect } from 'react'
import { LexicalComposer } from '@lexical/react/LexicalComposer'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin'
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin'
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin'
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary'
import { TablePlugin } from '@lexical/react/LexicalTablePlugin'
import { TableCellNode, TableNode, TableRowNode } from '@lexical/table'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $convertFromMarkdownString, TRANSFORMERS } from '@lexical/markdown'
import { $getRoot, EditorState } from 'lexical'
import EditorToolbar from './EditorToolbar'
import { editorConfig } from './editorConfig'

interface Props {
  onChange?: (editorState: EditorState) => void
  initialContent?: string
  placeholder?: string
  className?: string
  enableTables?: boolean
}

function isLexicalJSON(content: string): boolean {
  if (!content) return false
  const trimmed = content.trim()
  if (!trimmed.startsWith('{')) return false
  try {
    const parsed = JSON.parse(trimmed)
    return parsed.root !== undefined
  } catch {
    return false
  }
}

function MarkdownInitPlugin({ markdown }: { markdown: string }) {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    if (!markdown) return
    editor.update(() => {
      const root = $getRoot()
      root.clear()
      $convertFromMarkdownString(markdown, TRANSFORMERS)
    })
  }, [editor, markdown])

  return null
}

export default function Editor({
  onChange,
  initialContent = '',
  placeholder = 'Zacznij pisać...',
  className = '',
  enableTables = false,
}: Props) {
  const isJSON = isLexicalJSON(initialContent)

  const config = {
    ...editorConfig,
    ...(enableTables && { nodes: [...editorConfig.nodes, TableNode, TableRowNode, TableCellNode] }),
    ...(isJSON && { editorState: initialContent }),
  }

  return (
    <LexicalComposer initialConfig={config}>
      <div
        className={`bg-zinc-800 rounded-lg overflow-hidden border border-zinc-700 flex flex-col h-full ${className}`}
        role="textbox"
        aria-multiline="true"
        aria-label="Edytor tekstu"
      >
        <EditorToolbar />
        <div className="relative flex-1 min-h-0 overflow-y-auto scrollbar-webkit">
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className="min-h-full p-2 sm:p-4 outline-none text-zinc-200"
                aria-describedby="editor-placeholder"
              />
            }
            placeholder={
              <div
                id="editor-placeholder"
                className="absolute top-2 left-2 sm:top-4 sm:left-4 text-zinc-600 pointer-events-none"
              >
                {placeholder}
              </div>
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
          <HistoryPlugin />
          {enableTables && <TablePlugin hasCellMerge={false} />}
          {onChange && <OnChangePlugin onChange={onChange} />}
          {!isJSON && initialContent && <MarkdownInitPlugin markdown={initialContent} />}
        </div>
      </div>
    </LexicalComposer>
  )
}
