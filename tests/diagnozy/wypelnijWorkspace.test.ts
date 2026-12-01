import assert from 'node:assert/strict'
import test from 'node:test'
import { Window } from 'happy-dom'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import WypelnijWorkspace from '@/components/diagnozy/wypelnij/WypelnijWorkspace'

test('case chevrons indicate the next direction and keep the guide mounted', async () => {
  const window = new Window()
  Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true })
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  try {
    await act(() => root.render(createElement(WypelnijWorkspace, {
      caseText: 'Opis pacjenta',
      children: createElement('input', { defaultValue: '' }),
    })))
    const toggle = container.querySelector<HTMLButtonElement>('button[aria-label="Ukryj opis przypadku"]')
    assert.ok(toggle)
    assert.ok(toggle.querySelector('.lucide-chevron-left'))
    assert.ok(toggle.querySelector('.lucide-chevron-up'))
    const caseBody = document.getElementById(toggle.getAttribute('aria-controls') ?? '')
    const input = container.querySelector('input')
    assert.ok(caseBody)
    assert.ok(input)
    input.value = 'Wybrana odpowiedź'
    assert.equal(caseBody.hidden, false)

    await act(() => toggle.click())
    assert.equal(toggle.getAttribute('aria-expanded'), 'false')
    assert.equal(toggle.getAttribute('aria-label'), 'Pokaż opis przypadku')
    assert.ok(toggle.querySelector('.lucide-chevron-right'))
    assert.ok(toggle.querySelector('.lucide-chevron-down'))
    assert.equal(caseBody.hidden, true)
    assert.equal(container.querySelector('input'), input)
    assert.equal(input.value, 'Wybrana odpowiedź')

    await act(() => toggle.click())
    assert.equal(toggle.getAttribute('aria-expanded'), 'true')
    assert.equal(caseBody.hidden, false)
  } finally {
    await act(() => root.unmount())
    await window.happyDOM.abort()
  }
})
