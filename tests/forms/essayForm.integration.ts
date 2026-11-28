import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { mock, test } from 'node:test'
import AdmZip from 'adm-zip'
import { EMPTY_ESSAY } from '@/constants/essay'
import type { ContextChunk } from '@/types/retrievalTypes'

const corpus: ContextChunk = { origin: 'corpus', label: 'Kurs testowy', text: 'Zalecenia do planowania opieki.' }
let modelText = ''
const generateContent = mock.fn(async (_request: { contents: string }) => ({ text: modelText }))
const collect = mock.fn(async (_userId: string, _brief: unknown, attached: ContextChunk[]) => {
  const chunks = [...attached, corpus]
  return { chunks, sources: chunks.map(({ label, origin }) => ({ label, origin })) }
})
mock.module('server-only', { namedExports: {} })
mock.module('../../src/server/essays/collectEssayContext.ts', { namedExports: { collectEssayContext: collect } })
mock.module('../../src/server/vertex-rag/client.ts', {
  namedExports: { getGoogleAI: () => ({ models: { generateContent } }) },
})
const { writeEssay } = await import('../../src/server/essays/writeEssay')
const { readEssayForm } = await import('../../src/server/essays/readEssayForm')
const { extractEssayDocx } = await import('../../src/server/essays/extractEssayDocx')
const { renderEssayPdf } = await import('../../src/server/essays/pdf/renderEssayPdf')

const brief = { ...EMPTY_ESSAY.brief, course: 'pielegniarstwo', topic: 'Opieka pielęgniarska w przypadku testowym' }
const draft = { ...EMPTY_ESSAY, brief, editorContent: 'poprzedni dokument' }
const guideFile = process.env.WOLFMED_ESSAY_FORM_DOCX
const labels = ['Diagnoza pielęgniarska', 'Cel', 'Planowane interwencje', 'Zrealizowane interwencje', 'Ocena']
const cell = (text: string) => `<w:tc><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:tc>`
const row = (...values: string[]) => `<w:tr>${values.map(cell).join('')}</w:tr>`
const testGuide = new AdmZip()
testGuide.addFile('word/document.xml', Buffer.from(
  '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
  '<w:p><w:r><w:t>Dane pacjenta:</w:t></w:r></w:p>' +
  '<w:p><w:r><w:t>Wiek…… Nazwisko i imię……</w:t></w:r></w:p>' +
  `<w:tbl>${row('Data', 'Ocena pacjenta')}${row('', '')}</w:tbl><w:tbl>${labels.map((label) => row(label, '')).join('')}</w:tbl>` +
  '</w:body></w:document>',
))
const plans = Array.from({ length: 5 }, (_, i) => ({
  patient: 1, title: `Problem testowy ${i + 1}`, diagnosis: 'Opis problemu', goal: 'Cel mierzalny',
  plannedInterventions: 'Omówienie postępowania', completedInterventions: 'Wykonano pomiar RR.',
  evaluation: '', evaluationEvidence: '',
}))
const narrative = [{ title: 'Wprowadzenie', paragraphs: ['Krótkie wprowadzenie.'] },
  { title: 'Diagnozy i plan opieki', paragraphs: ['Plan według instrukcji uczelni.'], carePlans: plans }]

for (const [testName, filePath] of [['a second school template', undefined], ['Nowy przewodnik from the submission', guideFile]] as const) {
  test(`selected form is rendered and validated for ${testName}`, { skip: testName.startsWith('Nowy') && !filePath }, async () => {
    const data = filePath ? await readFile(filePath) : testGuide.toBuffer()
    const filename = filePath ? 'Nowy przewodnik.docx' : 'Karta innej uczelni.docx'
    const file = new File([Uint8Array.from(data)], filename)
    const form = await readEssayForm([file], '0')
    assert.ok(form)
    if (filePath) {
      assert.ok(form.fields.some(({ label }) => label === 'Utrzymanie higieny osobistej'))
      assert.ok(form.blocks.some(({ kind }) => kind === 'choices'))
      assert.ok(form.repeatTables.some(({ headers }) => headers.includes('Ocena stanu pacjenta')))
    }
    assert.ok(form.blocks.some(({ kind }) => kind === 'care'))
    const attached: ContextChunk[] = [
      { origin: 'material', label: form.sourceLabel, text: extractEssayDocx(Uint8Array.from(data).buffer, 2_000_000) },
      { origin: 'material', label: 'Szkolna instrukcja', text: 'Diagnozy – 4–6 prawidłowo sformułowane.' },
      { origin: 'material', label: 'Przypadek fikcyjny', text: 'Pacjent ma 58 lat. Wykonano pomiar RR.' },
    ]
    const formAnswers = Object.fromEntries(form.fields.map(({ id, label, privateField, options, multiple }) =>
      [id, privateField ? 'TESTOWE-DANE-DO-UKRYCIA' : label === 'Wiek' ? '58'
        : label === 'Nastrój' && multiple ? 'przestraszony; niepewny'
        : options?.includes('Ma trudności') ? 'Ma trudności' : 'Brak danych']))
    const formTables = Object.fromEntries(form.repeatTables.map(({ id, headers }) =>
      [id, [headers.map((_heading, index) => index === 0 ? 'Doba 1' : 'Pomiar kontrolny')]]))
    const full = { status: 'ready', gaps: [], sections: narrative, formAnswers, formTables }
    modelText = JSON.stringify(full)
    const before = [collect.mock.callCount(), generateContent.mock.callCount()]
    const result = await writeEssay('test-user', draft, attached, form)
    assert.deepEqual(result.gaps, [])
    assert.deepEqual([collect.mock.callCount() - before[0]!, generateContent.mock.callCount() - before[1]!], [1, 1])
    assert.match(generateContent.mock.calls.at(-1)!.arguments[0].contents, /Wymagana liczba diagnoz pielęgniarskich: 4–6/u)
    assert.doesNotMatch(result.editorContent, /TESTOWE-DANE-DO-UKRYCIA/)
    assert.match(result.editorContent, /Doba 1/)
    assert.match(result.editorContent, /Problem testowy 5/)
    if (filePath) assert.match(result.editorContent, /przestraszony; niepewny/u)
    assert.equal(result.editorContent.match(/Wykonano pomiar RR\./g)?.length, 5)
    assert.ok(result.sources.some(({ label }) => label === form.sourceLabel))

    const pdf = Buffer.from(await renderEssayPdf(result.documentTopic, result.editorContent, result.sources), 'base64')
    assert.equal(pdf.subarray(0, 4).toString(), '%PDF')
    if (filePath && process.env.WOLFMED_ESSAY_FORM_QA_PDF) await writeFile(process.env.WOLFMED_ESSAY_FORM_QA_PDF, pdf)

    modelText = JSON.stringify({ status: 'ready', gaps: [], usedSources: [{ label: form.sourceLabel, origin: 'material' }], sections: narrative })
    const omitted = await writeEssay('test-user', draft, attached, form)
    assert.match(omitted.gaps.join(' '), /Nie uzupełniono poprawnie formularza/u)
    assert.equal(omitted.editorContent, draft.editorContent)
    assert.equal(omitted.documentId, '')

    modelText = JSON.stringify({ ...full, sections: [{ ...narrative[1], carePlans: plans.slice(0, 1) }] })
    const insufficient = await writeEssay('test-user', draft, attached, form)
    assert.match(insufficient.gaps.join(' '), /4–6 diagnoz, a odpowiedź zawiera 1/u)
    assert.equal(insufficient.documentId, '')
  })
}
