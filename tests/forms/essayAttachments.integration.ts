import assert from 'node:assert/strict'
import AdmZip from 'adm-zip'
import { mock, test } from 'node:test'
import { ESSAY_ATTACHMENT_MAX_BYTES, ESSAY_ATTACHMENT_FIELD } from '@/constants/essay'

const extractBytes = mock.fn(async (bytes: ArrayBuffer, type: string) => {
  if (type === 'application/pdf') return 'Tekst z PDF'
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes).trim()
})
mock.module('server-only', { namedExports: {} })
mock.module('../../src/server/library/extract.ts', {
  namedExports: { extractDocumentBytes: extractBytes },
})

const { readEssayAttachments } = await import('../../src/server/essays/readEssayAttachments')
const { readEssayForm } = await import('../../src/server/essays/readEssayForm')

test('the selected DOCX supplies ordered field IDs and a dated observation table', async () => {
  const zip = new AdmZip()
  zip.addFile('word/document.xml', Buffer.from(
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
    '<w:p><w:r><w:t>OCENA PACJENTA:</w:t></w:r></w:p>' +
    '<w:p><w:r><w:t>Nazwisko i imię…… Wiek…… Rozpoznanie……</w:t></w:r></w:p>' +
    '<w:tbl><w:tr><w:tc><w:p><w:r><w:t>Data</w:t></w:r></w:p></w:tc>' +
    '<w:tc><w:p><w:r><w:t>Ocena stanu pacjenta</w:t></w:r></w:p></w:tc></w:tr>' +
    '<w:tr><w:tc><w:p/></w:tc><w:tc><w:p/></w:tc></w:tr></w:tbl>' +
    '</w:body></w:document>',
  ))
  const files = [new File(['Przypadek'], 'przypadek.txt'), new File([new Uint8Array(zip.toBuffer())], 'Przewodnik.docx')]
  const form = await readEssayForm(files, '1')
  assert.ok(form)
  assert.equal(form.sourceLabel, 'Załącznik 2 · Przewodnik.docx')
  assert.deepEqual(form.fields.map(({ id, label, privateField }) => [id, label, privateField]), [
    ['f1', 'Nazwisko i imię', true], ['f2', 'Wiek', false], ['f3', 'Rozpoznanie', false],
  ])
  assert.deepEqual(form.repeatTables[0]?.headers, ['Data', 'Ocena stanu pacjenta'])
  await assert.rejects(readEssayForm(files, '0'), /DOCX/)
  await assert.rejects(readEssayForm(files, '2'), /wybranego formularza/i)
})

test('selected files become request-scoped source chunks', async () => {
  const zip = new AdmZip()
  zip.addFile('word/document.xml', Buffer.from(
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
    '<w:p><w:r><w:t>Plan &amp; wytyczne</w:t></w:r></w:p>' +
    '<w:tbl><w:tr><w:tc><w:p><w:r><w:t>Ciśnienie</w:t></w:r></w:p></w:tc>' +
    '<w:tc><w:p><w:r><w:t>180/100</w:t></w:r></w:p></w:tc></w:tr></w:tbl>' +
    '</w:body></w:document>',
  ))
  const data = new FormData()
  data.append(ESSAY_ATTACHMENT_FIELD, new File([new Uint8Array(zip.toBuffer())], 'Wytyczne.docx'))
  data.append(ESSAY_ATTACHMENT_FIELD, new File(['Opis przypadku'], 'Przypadek.txt'))
  data.append(ESSAY_ATTACHMENT_FIELD, new File(['%PDF-1.7'], 'Przewodnik.pdf'))

  const chunks = await readEssayAttachments(data.getAll(ESSAY_ATTACHMENT_FIELD))
  assert.deepEqual(chunks.map(({ text }) => text), ['Plan & wytyczne\nCiśnienie | 180/100', 'Opis przypadku', 'Tekst z PDF'])
  assert.deepEqual(chunks.map(({ label }) => label), [
    'Załącznik 1 · Wytyczne.docx', 'Załącznik 2 · Przypadek.txt', 'Załącznik 3 · Przewodnik.pdf',
  ])
  assert.deepEqual(await readEssayAttachments([]), [])
})

test('invalid, oversized and mislabeled attachments fail on the server', async () => {
  await assert.rejects(readEssayAttachments([new File(['Plik'], 'legacy.doc')]), /PDF, TXT lub DOCX/)
  await assert.rejects(readEssayAttachments([new File([new Uint8Array(ESSAY_ATTACHMENT_MAX_BYTES + 1)], 'large.txt')]), /łączny limit/)
  await assert.rejects(readEssayAttachments([new File(['TXT'], 'wrong.pdf')]), /Nie udało się odczytać/)
  await assert.rejects(readEssayAttachments([new File(['TXT'], 'wrong.docx')]), /Nie udało się odczytać/)
})
