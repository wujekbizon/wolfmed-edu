import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mock, test } from 'node:test'
import { EMPTY_PRACTICE_STATE, PRACTICE_CATALOG_VERSION, PRACTICE_POLICY_VERSION } from '@/constants/learningPractice'
import { newestPracticeView } from '@/helpers/newestPracticeView'
import type { Test } from '@/types/dataTypes'
import type { PracticeItem } from '@/types/learningPracticeTypes'
import { practiceView } from '../companion/fixtures/practiceView'
import { practiceCatalogDatabase } from './fixtures/practiceCatalogDatabase'

const category = 'pielegniarstwo-internistyczne'
const userId = 'practice-test-user'
const firstQuestion: Test = {
  id: randomUUID(),
  meta: { category, course: 'pielegniarstwo' },
  data: { question: 'Choose A.', answers: [
    { option: 'A', isCorrect: true }, { option: 'B', isCorrect: false },
  ] },
}
mock.module('server-only', {})
const { toLearningQuestionCardData } = await import('../../src/helpers/toLearningQuestionCardData')
const { toPracticeCardProgress } = await import('../../src/helpers/toPracticeCardProgress')
const base: PracticeItem = {
  id: firstQuestion.id, revision: toLearningQuestionCardData([firstQuestion])[0]!.revision,
  attempts: [], hintOpened: false, revealed: false, priorExposure: false, version: 0, outcome: null,
}
const oldEventId = randomUUID()
const oldItem: PracticeItem = { ...base, version: 1, correctIndex: 0, outcome: 'unassisted',
  attempts: [{ selected: 0, correct: true, assisted: false, eventId: oldEventId }] }
const oldProgress = toPracticeCardProgress(oldItem, PRACTICE_CATALOG_VERSION)
const view = practiceView({ id: randomUUID(), category, total: 1, version: 1,
  cards: [oldProgress], summary: { ...practiceView().summary, unassisted: 1 } })
const bank = [firstQuestion]
const db = practiceCatalogDatabase({ id: view.id, userId, category, activeIndex: 0, items: [base],
  status: view.status, version: view.version, summary: view.summary, startedAt: new Date(view.startedAt),
  finishedAt: null, policyVersion: PRACTICE_POLICY_VERSION, catalogVersion: PRACTICE_CATALOG_VERSION, experimentArm: 'rules',
}, { sessionId: view.id, questionId: oldItem.id, position: 0, item: oldItem }, {
  sessionId: view.id, questionId: oldItem.id, eventId: oldEventId, ordinal: 1, type: 'answer_submitted',
  payload: { selected: 0, attempts: 1, correct: true }, response: view,
}, bank)

mock.module('next/server', { namedExports: { after: () => {} } })
mock.module('../../src/server/db/index.ts', { namedExports: { db } })
mock.module('../../src/server/learning/requireCategoryAccess.ts', { namedExports: {
  requireCategoryAccess: async (requestedCategory: string) => {
    assert.equal(requestedCategory, category)
    return userId
  },
} })
mock.module('../../src/server/learning/config.ts', { namedExports: { isPracticeEnabled: () => true } })
mock.module('../../src/lib/rateLimit.ts', { namedExports: { checkRateLimit: async () => ({ success: true }) } })
mock.module('../../src/server/memory/extractPractice.ts', { namedExports: {
  onPracticeActivity: () => assert.fail('Unexpected memory write'),
} })

const { practiceAction } = await import('../../src/actions/learning-practice')
const { readPracticeSession } = await import('../../src/server/learning/readSession')

test('new card saves once and old progress survives reloading', async (t) => {
  const before = db.snapshot()
  const addedQuestion = { ...firstQuestion, id: randomUUID(), data: { ...firstQuestion.data, question: 'Also choose A.' } }
  bank.push(addedQuestion)
  const addedCard = toLearningQuestionCardData(bank).find(card => card.id === addedQuestion.id)
  assert.ok(addedCard?.practiceable)

  const log = t.mock.method(console, 'error', () => {})
  const formData = new FormData()
  const eventId = randomUUID()
  for (const [field, value] of Object.entries({
    category, sessionId: view.id, version: String(view.version), eventId,
    command: 'answer', questionId: addedCard.id, selected: '0',
  })) formData.set(field, value)

  const previous = { ...EMPTY_PRACTICE_STATE, session: view }
  const result = await practiceAction(previous, formData)
  assert.equal(result.status, 'SUCCESS', String(log.mock.calls[0]?.arguments[1] ?? result.message))
  assert.equal(result.session?.question?.attemptId, eventId)
  assert.equal(result.session?.question?.attempts, 1)
  assert.deepEqual(newestPracticeView(view, result.session)?.cards[0], oldProgress)
  const saved = db.snapshot()
  assert.deepEqual(saved.session.items.map(item => item.id), [base.id, addedCard.id])
  assert.deepEqual(saved.items[0], before.items[0])
  assert.deepEqual(saved.events[0], before.events[0])
  assert.equal(saved.events.length, 2)
  assert.equal(saved.events[1]?.eventId, eventId)
  assert.equal(saved.events[1]?.type, 'answer_submitted')
  assert.equal(saved.writes, 3)

  const replay = await practiceAction(previous, formData)
  assert.equal(replay.status, 'SUCCESS')
  assert.deepEqual(replay.session, result.session)
  assert.deepEqual(db.snapshot(), saved)

  const reloaded = await readPracticeSession(userId, category)
  assert.equal(reloaded?.id, view.id)
  assert.equal(reloaded.version, view.version + 1)
  assert.deepEqual(reloaded.summary, { ...view.summary, unassisted: 2 })
  assert.deepEqual(reloaded.cards.find(card => card.id === base.id), oldProgress)
  assert.equal(reloaded.cards.find(card => card.id === addedCard.id)?.attempts, 1)
  assert.equal(log.mock.callCount(), 0)
})
