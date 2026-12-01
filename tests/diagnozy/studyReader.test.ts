import assert from 'node:assert/strict'
import test from 'node:test'
import { Window } from 'happy-dom'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import DiagnozaStudyView from '@/components/diagnozy/DiagnozaStudyView'
import type { Diagnoza } from '@/types/diagnozyTypes'

const diagnoza: Diagnoza = {
  id: '1',
  slug: 'test',
  title: 'Diagnoza testowa',
  section: '1.1',
  chapter: { number: '1', title: 'Rozdział' },
  definicja: 'Treść definicji',
  cechyCharakteryzujace: ['Cecha'],
  czynnikiEtiologiczne: { patofizjologiczne: [], zwiazaneZLeczeniem: [], sytuacyjne: [], rozwojowe: [] },
  kryteriaRozpoznawania: { subiektywne: [], obiektywne: [] },
  opisPrzypadku: 'Przypadek',
  diagnozaPielegniarska: 'Diagnoza',
  celeOpieki: ['Cel'],
  interwencje: [{ interwencja: 'Interwencja', uzasadnienie: 'Treść uzasadnienia' }],
  oczekiwaneWyniki: 'Wynik',
}

test('study navigation switches the reader between definition and interventions', async () => {
  const window = new Window()
  Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true })
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  try {
    await act(() => root.render(createElement(DiagnozaStudyView, { diagnoza })))
    const nav = container.querySelector('nav[aria-label="Sekcje diagnozy"]')
    assert.ok(nav)
    const buttons = Array.from(nav.querySelectorAll('button'))
    const definition = buttons.find(button => button.textContent === 'Definicja')
    const interventions = buttons.find(button => button.textContent === 'Interwencje pielęgniarskie')
    assert.ok(definition)
    assert.ok(interventions)
    assert.equal(definition.getAttribute('aria-current'), 'true')
    const readingPane = container.querySelector('article [role="region"]')
    assert.equal(readingPane?.getAttribute('tabindex'), '0')
    assert.equal(readingPane?.getAttribute('aria-labelledby'), container.querySelector('article h2')?.id)
    assert.match(container.querySelector('article')?.textContent ?? '', /Treść definicji/)
    await act(() => interventions.click())
    assert.equal(interventions.getAttribute('aria-current'), 'true')
    assert.match(container.querySelector('article')?.textContent ?? '', /Treść uzasadnienia/)
    await act(() => definition.click())
    assert.match(container.querySelector('article')?.textContent ?? '', /Treść definicji/)
  } finally {
    await act(() => root.unmount())
    await window.happyDOM.abort()
  }
})
