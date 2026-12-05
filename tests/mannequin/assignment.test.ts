import assert from 'node:assert/strict'
import test from 'node:test'
import { Window } from 'happy-dom'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import WykonanieStep from '@/components/diagnozy/egzamin/WykonanieStep'
import type { BodyZoneAssignments } from '@/types/diagnozyTypes'

test('assign chest, advance, revisit the selected chest', async () => {
  const window = new Window()
  Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const zones: BodyZoneAssignments = {}
  const render = () => root.render(createElement(WykonanieStep, {
    interwencje: ['A', 'B'], zones,
    onAssign(item, zone) {
      zones[item] = zone
      render()
    },
  }))
  const chest = () => container.querySelector('svg [aria-label="Klatka piersiowa"]')
  try {
    await act(render)
    const listToggle = container.querySelector<HTMLButtonElement>('button[aria-label="Lista interwencji"]')
    assert.ok(listToggle, 'mobile intervention list can be expanded')
    assert.equal(listToggle.getAttribute('aria-expanded'), 'false')
    await act(() => listToggle.click())
    assert.equal(listToggle.getAttribute('aria-expanded'), 'true')
    const target = chest()
    assert.ok(target, 'SVG chest target exists')
    await act(() => { target.dispatchEvent(new window.MouseEvent('click', { bubbles: true }) as unknown as Event) })
    assert.deepEqual(zones, { A: 'klatka-piersiowa' })
    assert.equal(container.querySelector('[title="B"]')?.getAttribute('aria-pressed'), 'true')
    await act(() => container.querySelector<HTMLButtonElement>('[title="A"]')!.click())
    assert.equal(listToggle.getAttribute('aria-expanded'), 'false')
    assert.equal(chest()?.getAttribute('aria-pressed'), 'true')
    const button = (label: string) => {
      const match = Array.from(container.querySelectorAll('button')).find(node => node.textContent === label)
      assert.ok(match)
      return match
    }
    await act(() => button('Tył').click())
    assert.deepEqual(zones, { A: 'klatka-piersiowa' })
    const back = container.querySelector('svg [aria-label="Plecy / okolica krzyżowa"]')
    assert.ok(back)
    await act(() => {
      back.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }) as unknown as Event)
    })
    assert.deepEqual(zones, { A: 'plecy' })
    const picker = container.querySelector('details')
    assert.ok(picker)
    assert.equal(picker.open, false)
    await act(() => picker.querySelector('summary')!.click())
    assert.equal(picker.open, true)
    await act(() => button('Plecy / okolica krzyżowa').click())
    assert.deepEqual(zones, { A: 'plecy', B: 'plecy' })
    await act(() => button('Całe ciało').click())
    assert.equal(zones.B, 'cale-cialo')
  } finally {
    await act(() => root.unmount())
    await window.happyDOM.abort()
  }
})
