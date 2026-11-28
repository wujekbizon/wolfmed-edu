import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { ESSAY_TABS } from '@/constants/essay'

test('the Plan panel explains that writing can start directly from requirements', () => {
  const brief = readFileSync(new URL('../../src/components/cells/essay/EssayBriefForm.tsx', import.meta.url), 'utf8')
  const plan = readFileSync(new URL('../../src/components/cells/essay/EssayPlan.tsx', import.meta.url), 'utf8')

  assert.match(plan, /Plan jest opcjonalny\. W zakładce Wymagania możesz od razu wybrać „Napisz pracę”\./)
  assert.equal(ESSAY_TABS.find(({ id }) => id === 'plan')?.label, 'Plan')
  assert.match(brief, /<Button type="submit" form=\{id\}[^>]*>\s*\{pending \?.*Napisz pracę/)
})
