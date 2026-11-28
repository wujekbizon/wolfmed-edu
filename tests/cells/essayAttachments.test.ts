import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('essay attachments travel through generation with library selectors still available', () => {
  const read = (path: string) => readFileSync(new URL(`../../src/${path}`, import.meta.url), 'utf8')
  const materials = read('components/cells/essay/EssayMaterials.tsx')
  const cell = read('components/cells/essay/EssayCell.tsx')
  const generation = read('actions/essay-generate.ts')

  assert.doesNotMatch(materials, /openEssayUploadModal/)
  assert.match(materials, /Wybierz materiały i notatki/)
  assert.match(cell, /data\.append\(ESSAY_ATTACHMENT_FIELD, file\)/)
  assert.match(generation, /readEssayAttachments\(data\.getAll\(ESSAY_ATTACHMENT_FIELD\)\)/)
})
