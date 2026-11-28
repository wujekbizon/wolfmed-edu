import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { mock, test } from 'node:test'
import { EMPTY_ESSAY, ESSAY_REQUIREMENTS_CHARS } from '@/constants/essay'
import type { ContextChunk } from '@/types/retrievalTypes'
import type { EssayBrief } from '@/types/essayTypes'

const corpus = { origin: 'corpus' as const, label: 'Materiały kursowe', text: 'Przykładowy fragment materiału kursowego.' }
const note = { origin: 'note' as const, label: 'Notatka testowa', text: 'Przykładowa notatka użytkownika.' }
const { text: corpusText, ...corpusSource } = corpus
const { text: noteText, ...noteSource } = note
const testTitle = 'Praca testowa'
const preset = [{ id: 'preset', title: 'Domyślny plan', description: '', words: 0 }]

let modelText = ''
const generateContent = mock.fn(async (_request: { contents: string; config: { responseMimeType?: string; responseJsonSchema?: unknown; httpOptions?: { retryOptions?: { attempts?: number } } } }) => ({ text: modelText }))
const collectContext = mock.fn(async (_userId: string, _brief: EssayBrief, attached: ContextChunk[] = []) => ({
  chunks: [...attached, corpus, note],
  sources: [...attached.map(({ origin, label }) => ({ origin, label })), corpusSource, noteSource],
}))

mock.module('server-only', { namedExports: {} })
mock.module('../../src/server/essays/collectEssayContext.ts', {
  namedExports: { collectEssayContext: collectContext },
})
mock.module('../../src/server/vertex-rag/client.ts', {
  namedExports: { getGoogleAI: () => ({ models: { generateContent } }) },
})

const { writeEssay } = await import('../../src/server/essays/writeEssay')
const { EssayBriefSchema, EssayDraftSchema } = await import('../../src/server/schema')
const { renderEssayPdf } = await import('../../src/server/essays/pdf/renderEssayPdf')
const brief = { ...EMPTY_ESSAY.brief, course: 'pielegniarstwo', topic: testTitle }

test('an attached school guide can override a preset without replacing existing sources', async () => {
  const source = { origin: 'material' as const, label: 'Załącznik 1 · Instrukcja.docx' }
  const text = 'Zatytułuj pierwszą część Ocena pacjenta.'
  modelText = JSON.stringify({
    status: 'ready', gaps: [], usedSources: [source, noteSource],
    sections: [{ title: 'Ocena pacjenta', paragraphs: ['Opis części.'] }],
  })
  const result = await writeEssay('test-user', { ...EMPTY_ESSAY, brief, sections: preset }, [{ ...source, text }])
  const input = generateContent.mock.calls.at(-1)?.arguments[0].contents ?? ''
  for (const expected of [text, noteText, corpusText]) assert.ok(input.includes(expected))
  assert.deepEqual(result.sources, [source, noteSource])
  assert.match(result.editorContent, /Ocena pacjenta/)
})

test('additional instructions and a named form are passed to generation together', async () => {
  const additional = 'Wypełnij Nowy przewodnik na podstawie studium przypadku.'
  const guide = { origin: 'material' as const, label: 'Załącznik 1 · Nowy przewodnik.docx', text: 'Wydolność samoobsługowa: Utrzymanie higieny osobistej' }
  modelText = JSON.stringify({
    status: 'ready', gaps: [],
    sections: [{ title: 'Nowy przewodnik', tables: [[['Pole', 'Dane'], ['Utrzymanie higieny osobistej', 'Brak danych']]] }],
  })
  const before = generateContent.mock.callCount()
  const result = await writeEssay('test-user', { ...EMPTY_ESSAY, brief: { ...brief, additional } }, [guide])
  const input = generateContent.mock.calls.at(-1)?.arguments[0].contents ?? ''
  assert.ok(input.includes(additional) && input.includes(guide.label) && input.includes(guide.text))
  assert.match(input, /odszukaj wskazany formularz po nazwie/u)
  assert.match(result.editorContent, /Utrzymanie higieny osobistej.*Brak danych/u)
  assert.equal(generateContent.mock.callCount() - before, 1)
})

test('case-study generation gives the model the school guide and separates four types of case evidence', async () => {
  const guide = { origin: 'material' as const, label: 'Załącznik 1 · Przewodnik.docx', text: 'Opisz wywiad, ocenę fizykalną, badania, leczenie i przygotowanie do samokontroli. Użyj PES.' }
  const record = { origin: 'material' as const, label: 'Załącznik 2 · Przypadek.txt', text: 'Czynności do wykonania: pomiar kontrolny. Obserwacja w drugiej dobie: oddech prawidłowy.' }
  modelText = JSON.stringify({
    status: 'ready', gaps: [],
    sections: [
      { title: 'Studium przypadku', paragraphs: ['W drugiej dobie oddech był prawidłowy.'] },
      { title: 'Diagnozy i plan opieki', paragraphs: ['Plan obejmuje pomiar kontrolny.'] },
    ],
  })
  const before = generateContent.mock.callCount()
  await writeEssay('test-user', { ...EMPTY_ESSAY, brief, sections: preset }, [guide, record])
  const input = generateContent.mock.calls.at(-1)?.arguments[0].contents ?? ''
  assert.ok(input.includes(guide.text) && input.includes(record.text))
  assert.match(input, /zwięzłą syntezę przypadk/u)
  assert.match(input, /Nie przepisuj rekordu pacjenta/u)
  assert.match(input, /Nie powtarzaj w akapitach danych już pokazanych w tabeli/u)
  assert.match(input, /oddzielne elementy w sections/)
  assert.match(input, /Czynności do wykonania.*plannedInterventions/)
  assert.match(input, /Obserwacje i pomiary.*completedInterventions/)
  assert.match(input, /późniejsza obserwacja nie potwierdza osiągnięcia celu w wyznaczonym czasie/)
  assert.equal(generateContent.mock.callCount() - before, 1)
})

test('case prompt requires matching clinical context before carrying numeric recommendations into the plan', async () => {
  const caseRecord = { origin: 'material' as const, label: 'Załącznik 1 · Przypadek.pdf', text: 'Przyjęcie z powodu zaostrzenia POChP. Zlecono tlenoterapię, bez podania celu saturacji.' }
  const lecture = { origin: 'material' as const, label: 'Materiały POChP', text: 'Wykład opisuje cel saturacji dla przewlekłej tlenoterapii domowej.' }
  modelText = JSON.stringify({ status: 'ready', gaps: [], sections: [{ title: 'Studium przypadku', paragraphs: ['Przyjęcie z powodu zaostrzenia.'] }] })
  const queriesBefore = collectContext.mock.callCount()
  const callsBefore = generateContent.mock.callCount()
  await writeEssay('test-user', { ...EMPTY_ESSAY, brief }, [caseRecord, lecture])
  const input = generateContent.mock.calls.at(-1)?.arguments[0].contents ?? ''
  assert.ok(input.includes(caseRecord.text) && input.includes(lecture.text))
  assert.match(input, /Fakty o pacjencie.*wyłącznie.*opisu przypadku/u)
  assert.match(input, /zgodność fazy choroby, miejsca opieki i populacji/u)
  assert.match(input, /tlenoterapii domowej.*ostrego zaostrzenia/u)
  assert.match(input, /cele saturacji, dawki, częstotliwość pomiarów/u)
  assert.match(input, /Pomiń inicjały/u)
  assert.equal(collectContext.mock.callCount() - queriesBefore, 1)
  assert.equal(generateContent.mock.callCount() - callsBefore, 1)
})

test('pasted school rubric overrides a generic plan and enforces the same input limit on saved drafts', async () => {
  const requirements = 'Porównaj dwa zagadnienia. Zakończ podsumowaniem.'
  modelText = JSON.stringify({
    status: 'ready', gaps: [], usedSources: [corpusSource, noteSource, { origin: 'material', label: 'Wymyślony plik' }],
    sections: [{ title: 'Porównanie', paragraphs: ['Żółć i łódź.'] }, { title: 'Podsumowanie', paragraphs: ['Krótkie podsumowanie.'] }],
  })
  const result = await writeEssay('test-user', { ...EMPTY_ESSAY, brief: { ...brief, requirements }, sections: preset })
  const input = generateContent.mock.calls.at(-1)?.arguments[0].contents ?? ''
  for (const expected of [requirements, corpusText, noteText]) assert.ok(input.includes(expected))
  assert.match(result.editorContent, /Porównanie/)
  assert.doesNotMatch(result.editorContent, /Plan opieki/)
  assert.deepEqual(result.sources, [corpusSource, noteSource])
  assert.equal(result.cover, undefined)
  const pdf = Buffer.from(await renderEssayPdf(testTitle, result.editorContent, result.sources), 'base64')
  assert.equal(pdf.subarray(0, 4).toString(), '%PDF')

  const atLimit = { ...brief, requirements: 'ą'.repeat(ESSAY_REQUIREMENTS_CHARS) }
  assert.ok(EssayBriefSchema.safeParse(atLimit).success)
  assert.ok(EssayDraftSchema.safeParse({ ...EMPTY_ESSAY, brief: atLimit }).success)
  assert.equal(EssayBriefSchema.safeParse({ ...atLimit, requirements: atLimit.requirements + 'ą' }).success, false)
})

test('case 37 paste can produce a cover, results table and five diagnoses without the case checkbox', {
  skip: !process.env.WOLFMED_ESSAY_CASE37_TEXT,
}, async () => {
  const requirements = await readFile(process.env.WOLFMED_ESSAY_CASE37_TEXT!, 'utf8')
  const inputBrief = { ...brief, requirements }
  assert.ok(EssayBriefSchema.safeParse(inputBrief).success)
  const carePlans = Array.from({ length: 5 }, (_, index) => ({
    patient: 1, diagnosis: `Diagnoza ${index + 1}`, goal: 'Cel mierzalny', plannedInterventions: 'Działania planowane',
    completedInterventions: '', evaluation: '',
  }))
  modelText = JSON.stringify({
    status: 'ready', gaps: [], usedPastedCase: true, usedSources: [corpusSource],
    cover: { institution: 'Uczelnia testowa', author: 'Autorka testowa' },
    sections: [
      { title: 'Wprowadzenie', paragraphs: ['Zażółć gęślą jaźń.'] },
      { title: 'Studium przypadku', paragraphs: ['Wyniki z dokumentacji.'], tables: [[['Parametr', 'Wynik'], ['Glikemia', '239 mg/dl']]] },
      { title: 'Diagnozy i plan opieki', paragraphs: ['Plan opieki.'], carePlans },
    ],
  })
  const result = await writeEssay('test-user', { ...EMPTY_ESSAY, brief: inputBrief })
  const input = generateContent.mock.calls.at(-1)?.arguments[0].contents ?? ''
  assert.ok(input.includes(JSON.stringify(requirements)), 'The entire paste reaches the model')
  const children = JSON.parse(result.editorContent).root.children as { type: string; tag?: string }[]
  assert.equal(children.filter(({ type }) => type === 'table').length, 1)
  assert.equal(children.filter(({ tag }) => tag === 'h3').length, 5)
  assert.match(result.editorContent, /Brak udokumentowanych danych do oceny/)
  assert.equal(result.sources.at(-1)?.label, 'Opis przypadku wklejony w wymaganiach')
  const pdf = Buffer.from(await renderEssayPdf(testTitle, result.editorContent, result.sources, result.cover), 'base64')
  assert.equal(pdf.subarray(0, 4).toString(), '%PDF')
  if (process.env.WOLFMED_ESSAY_QA_PDF) await writeFile(process.env.WOLFMED_ESSAY_QA_PDF, pdf)
})

test('missing case data returns a gap and keeps the prior draft', async () => {
  modelText = JSON.stringify({ status: 'no_source', gaps: ['Dodaj opis przypadku.'], sections: [] })
  const result = await writeEssay('test-user', { ...EMPTY_ESSAY, editorContent: 'existing', brief: { ...brief, requirements: 'Studium przypadku z planem opieki.' } })
  assert.equal(result.editorContent, 'existing')
  assert.deepEqual(result.gaps, ['Dodaj opis przypadku.'])
})

test('one retrieval and one generation remove duplicate literature and unsupported case outcomes', async () => {
  const requirements = 'Studium przypadku, dwie diagnozy, 1000–1200 słów. Pacjent odbył edukację grupową. Brak pomiaru kontrolnego.'
  const carePlan = {
    patient: 1, diagnosis: 'Potrzeba edukacji', goal: 'Przed wypisem pacjent wymieni dwie zasady.',
    plannedInterventions: 'Omówienie zasad z pacjentem.',
  }
  modelText = JSON.stringify({
    status: 'ready', gaps: [], usedPastedCase: true, usedSources: [corpusSource],
    sections: [
      { title: 'Plan opieki', paragraphs: ['Plan dla pacjenta.'], carePlans: [
        { ...carePlan, completedInterventions: 'Pacjent odbył edukację grupową.', evaluation: 'Pacjent odbył edukację grupową.', evaluationEvidence: 'Pacjent odbył edukację grupową.' },
        { ...carePlan, completedInterventions: 'Pacjent otrzymał wsparcie psychologiczne.', evaluation: 'Uzyskano prawidłowy pomiar kontrolny.' },
      ] },
      { title: 'Literatura', paragraphs: ['Zdublowany wykaz literatury.'] },
    ],
  })
  const retrievalBefore = collectContext.mock.callCount()
  const generationBefore = generateContent.mock.callCount()
  const result = await writeEssay('test-user', { ...EMPTY_ESSAY, brief: { ...brief, requirements } })
  assert.doesNotMatch(result.editorContent, /Zdublowany wykaz|wsparcie psychologiczne|Uzyskano prawidłowy pomiar/)
  assert.match(result.editorContent, /Pacjent odbył edukację grupową/)
  assert.match(result.editorContent, /Brak udokumentowanych danych do oceny/)
  assert.equal(collectContext.mock.callCount() - retrievalBefore, 1)
  assert.equal(generateContent.mock.callCount() - generationBefore, 1)
  const request = generateContent.mock.calls.at(-1)?.arguments[0]
  assert.doesNotMatch(request?.contents ?? '', /SCHEMAT JSON:/)
  assert.ok(request?.config.responseJsonSchema)
  assert.equal(request?.config.responseMimeType, 'application/json')
  assert.equal(request?.config.httpOptions?.retryOptions?.attempts, 1)
})

test('a fenced case response with a table-only section uses the original call', async () => {
  modelText = '```json\n' + JSON.stringify({
    status: 'ready', gaps: [],
    sections: [{ title: 'Studium przypadku', tables: [[['Pomiar', 'Wynik'], ['Brak wyniku']]] }],
  }) + '\n```'
  const before = generateContent.mock.callCount()
  const result = await writeEssay('test-user', { ...EMPTY_ESSAY, brief })
  assert.match(result.editorContent, /Brak wyniku/)
  const children = JSON.parse(result.editorContent).root.children as {
    type: string
    children: { children: unknown[] }[]
  }[]
  assert.deepEqual(children.find(({ type }) => type === 'table')?.children.map(({ children }) => children.length), [2, 2])
  assert.equal(generateContent.mock.callCount() - before, 1)
})

test('a case response with rows directly under tables renders one table without another call', async () => {
  const rows = [['Parametr', 'Wynik'], ['RR', '170/90 mmHg'], ['Oddech', '26/min'], ['Tętno', '105/min'], ['Temperatura', '38,4°C']]
  modelText = JSON.stringify({
    status: 'ready', gaps: [],
    sections: [{ title: 'Wprowadzenie', paragraphs: ['Cel pracy.'] }, { title: 'Studium przypadku', tables: rows }],
  })
  const before = generateContent.mock.callCount()
  const result = await writeEssay('test-user', { ...EMPTY_ESSAY, brief })
  const children = JSON.parse(result.editorContent).root.children as { type: string; children: unknown[] }[]
  const tables = children.filter(({ type }) => type === 'table')
  assert.equal(tables.length, 1)
  assert.equal(tables[0]?.children.length, rows.length)
  assert.match(result.editorContent, /170\/90 mmHg/)
  assert.equal(generateContent.mock.callCount() - before, 1)
})

test('essay development diagnostics capture the prompt and raw reply and identify the failing stage', async (t) => {
  const log = t.mock.method(console, 'log', () => {})
  const warn = t.mock.method(console, 'warn', () => {})
  const env: Record<string, string | undefined> = process.env
  const previousEnv = env.NODE_ENV
  env.NODE_ENV = 'development'
  try {
    modelText = '  synthetic-case-response\n'
    await assert.rejects(writeEssay('test-user', { ...EMPTY_ESSAY, brief }), /Nie udało się odczytać odpowiedzi/)
    const request = generateContent.mock.calls.at(-1)?.arguments[0]
    assert.equal(log.mock.calls[0]?.arguments.at(-1), request?.contents)
    assert.equal(log.mock.calls[1]?.arguments.at(-1), modelText)
    assert.match(JSON.stringify(warn.mock.calls[0]?.arguments), /invalid JSON/)

    modelText = JSON.stringify({ status: 'ready', gaps: [], sections: [{ title: null, paragraphs: ['synthetic-case-response'] }] })
    await assert.rejects(writeEssay('test-user', { ...EMPTY_ESSAY, brief }), /Nie udało się odczytać odpowiedzi/)
    const diagnostics = JSON.stringify(warn.mock.calls[1]?.arguments)
    assert.match(diagnostics, /schema mismatch/)
    assert.match(diagnostics, /sections\.0\.title/)
    assert.doesNotMatch(JSON.stringify(warn.mock.calls.map(({ arguments: args }) => args)), /synthetic-case-response/)
  } finally {
    if (previousEnv === undefined) delete env.NODE_ENV
    else env.NODE_ENV = previousEnv
  }
})
