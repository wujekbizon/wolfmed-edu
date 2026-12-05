import assert from 'node:assert/strict'
import test from 'node:test'
import { Window } from 'happy-dom'
import { act, createElement } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import DiagnozaCard from '@/components/diagnozy/DiagnozaCard'

test('diagnosis card serves single-line classes and hydrates without warnings', async () => {
  const card = createElement(DiagnozaCard, {
    diagnoza: {
      id: '1',
      slug: 'test',
      section: '1.1',
      chapterNumber: '1',
      chapterTitle: 'Rozdział',
      title: 'Diagnoza',
      definicjaSnippet: 'Definicja',
    },
    completed: true,
  })
  const window = new Window()
  const container = window.document.createElement('div')
  container.innerHTML = renderToString(card)
  for (const element of container.querySelectorAll('[class]')) {
    assert.doesNotMatch(element.getAttribute('class') ?? '', /[\r\n]/)
  }

  Object.assign(globalThis, { window, self: window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true })
  const errors: unknown[] = []
  const originalError = console.error
  console.error = (...args) => { errors.push(args) }
  let root: ReturnType<typeof hydrateRoot> | undefined
  try {
    await act(() => {
      root = hydrateRoot(container as unknown as HTMLElement, card, {
        onRecoverableError: (error) => { errors.push(error) },
      })
    })
    assert.deepEqual(errors, [])
  } finally {
    console.error = originalError
    await act(() => root?.unmount())
    await window.happyDOM.abort()
  }
})
