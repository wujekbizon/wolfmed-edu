import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('empty essay text shows the instruction centered in a spacious white card', () => {
  const source = readFileSync(new URL('../../src/components/cells/essay/EssayText.tsx', import.meta.url), 'utf8')
  const emptyState = /if \(!draft\.editorContent\)([\s\S]*?)\n  return \(/.exec(source)?.[1]

  assert.ok(emptyState)
  assert.match(emptyState, /<Card className="[^"]*\bmin-h-48\b[^"]*\bplace-items-center\b[^"]*\btext-center\b[^"]*">/)
  assert.match(emptyState, /Uzupełnij wymagania i wybierz „Napisz pracę”\./)
})
