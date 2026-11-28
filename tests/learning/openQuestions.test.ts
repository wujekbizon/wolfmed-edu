import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { filterOpenQuestions } from '../../src/helpers/filterOpenQuestions'
import { openQuestionBankSchema } from '../../src/server/learning/openQuestionBankSchema'
import type { OpenQuestion } from '../../src/types/openQuestionTypes'

const internal: OpenQuestion = {
  id: 'internal',
  meta: { course: 'pielegniarstwo', category: 'pielegniarstwo-internistyczne', number: 1, topics: ['Układ oddechowy'] },
  data: { question: 'Pytanie z interny', sections: [{ heading: 'Objawy', bullets: ['Duszność wysiłkowa.'] }], sources: [] },
}

const surgical: OpenQuestion = {
  id: 'surgical',
  meta: { course: 'pielegniarstwo', category: 'pielegniarstwo-chirurgiczne', number: 1, topics: ['Rany'] },
  data: { question: 'Pytanie z chirurgii', sections: [{ heading: 'Odpowiedź', paragraphs: ['Zmiana opatrunku.', 'Ocena rany.'] }], sources: [] },
}

test('open-question search still reads interna bullets', () => {
  assert.deepEqual(filterOpenQuestions([internal], 'dusznosc', ''), [internal])
})

test('open-question search reads surgical paragraphs and respects topic selection', () => {
  assert.deepEqual(filterOpenQuestions([internal, surgical], 'opatrunku', 'Rany'), [surgical])
  assert.deepEqual(filterOpenQuestions([internal, surgical], 'opatrunku', 'Układ oddechowy'), [])
})

test('the bundled interna and surgical banks both validate for import', () => {
  const banks = [
    ['pielegniarstwo-internistyczne', 56],
    ['pielegniarstwo-chirurgiczne', 160],
  ] as const
  for (const [category, count] of banks) {
    const file = new URL(`../../data/${category}.json`, import.meta.url)
    const bank = openQuestionBankSchema.parse(JSON.parse(readFileSync(file, 'utf8')))
    assert.equal(bank.category, category)
    assert.deepEqual(bank.questions.map(({ number }) => number), Array.from({ length: count }, (_, i) => i + 1))
  }
})

test('the importer rejects a section containing both bullets and paragraphs', () => {
  const question = {
    ...surgical.data,
    number: surgical.meta.number,
    topics: surgical.meta.topics,
    sections: [{ heading: 'Odpowiedź', paragraphs: ['Akapit.'], bullets: ['Punkt.'] }],
  }
  const bank = { course: surgical.meta.course, category: surgical.meta.category, questions: [question] }
  assert.equal(openQuestionBankSchema.safeParse(bank).success, false)
})