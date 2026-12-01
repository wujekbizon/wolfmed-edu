import 'server-only'
import { randomUUID } from 'node:crypto'
import { collectEssayContext } from './collectEssayContext'
import { generateEssayDraft } from './generateEssayDraft'
import type { EssayTextResponse } from '@/server/schema'
import { buildEssayDocument } from '@/helpers/buildEssayDocument'
import { getEssayTemplatePrompt } from '@/helpers/getEssayTemplatePrompt'
import { assembleEssayForm } from './assembleEssayForm'
import { getEssayFormPrompt } from './getEssayFormPrompt'
import { getEssayDiagnosisRange } from './getEssayDiagnosisRange'
import { prepareEssaySections } from './prepareEssaySections'
import { ESSAY_DOCUMENT_CHARS, ESSAY_MAX_WORDS, ESSAY_TIMEOUT_MS } from '@/constants/essay'
import { ESSAY_WRITE_TASK } from '@/constants/essayPrompts'
import type { EssayDraft } from '@/types/essayTypes'
import type { ContextChunk } from '@/types/retrievalTypes'
import type { EssayFormTemplate } from '@/types/essayFormTypes'

export async function writeEssay(userId: string, draft: EssayDraft, attachments: ContextChunk[] = [], selectedForm?: EssayFormTemplate): Promise<EssayDraft> {
  const { course, kind, topic, requirements, additional } = draft.brief
  const signal = AbortSignal.timeout(ESSAY_TIMEOUT_MS)
  const supplied = await collectEssayContext(userId, draft.brief, attachments)
  const careInForm = selectedForm?.blocks.some(({ kind }) => kind === 'care') ?? false
  const template = getEssayTemplatePrompt(draft.brief, Boolean(selectedForm), careInForm)
  const brief = JSON.stringify({ course, kind, topic, requirements, additional })
  const diagnosisRange = selectedForm && course === 'pielegniarstwo'
    ? getEssayDiagnosisRange(requirements, attachments.filter(({ label }) => label !== selectedForm.sourceLabel).map(({ text }) => text))
    : undefined
  const formPrompt = selectedForm ? `\n\n${getEssayFormPrompt(selectedForm, diagnosisRange)}` : ''
  const input = `${template}${formPrompt}\nWYMAGANIA:\n${brief}`
  const prompt = `${ESSAY_WRITE_TASK}\n${input}`
  const { result, context } = await generateEssayDraft(userId, topic, prompt, supplied, careInForm, signal)
  if (result.status !== 'ready' || result.gaps.length) {
    return { ...draft, gaps: result.gaps.length ? result.gaps : ['Materiały nie wystarczają do napisania wszystkich części.'] }
  }
  const hasEvidence = context.chunks.some(({ label }) => label !== selectedForm?.sourceLabel) ||
    (result.usedPastedCase && requirements.trim())
  if (!hasEvidence) return { ...draft, gaps: ['Brakuje źródeł do przygotowania treści pracy. Dodaj notatkę lub materiał.'] }
  const bibliographyHeading = /^(?:\d+[.)]\s*)?(?:literatura|bibliografia|piśmiennictwo|źródła|wykaz (?:źródeł|literatury))\s*[:.]?$/iu
  const modelSections: ReturnType<typeof EssayTextResponse.parse>['sections'] = result.sections
  const caseSections = modelSections
    .filter(({ title }) => !bibliographyHeading.test(title))
    .map((section) => ({ ...section, carePlans: section.carePlans ?? [] }))
    .filter((section) => section.paragraphs.length || section.tables?.length || section.carePlans.length)
  if ('carePlans' in result && result.carePlans.length) {
    caseSections.push({ title: 'Diagnozy i plan opieki', paragraphs: [], carePlans: result.carePlans })
  }
  if (!caseSections.length && !selectedForm) throw new Error('Odpowiedź nie zawiera treści pracy. Spróbuj ponownie.')
  const caseRecords = [requirements, additional, ...context.chunks
    .filter(({ origin, label }) => origin !== 'corpus' && label !== selectedForm?.sourceLabel).map(({ text }) => text)]
    .map((text) => text.normalize('NFC').replace(/\s+/g, ' '))
  const plans = caseSections.flatMap((section) => section.carePlans)
  const patients = new Set(plans.map((plan) => plan.patient))
  if (plans.some(({ patient }) => patient > patients.size)) {
    throw new Error('Otrzymany plan opieki zawiera niespójną numerację pacjentów. Spróbuj ponownie.')
  }
  const problemLabel = course === 'opiekun-medyczny' ? 'Potrzeba opiekuńcza' : 'Diagnoza pielęgniarska'
  const { body: sections, carePlans, careIntroduction } = prepareEssaySections(
    caseSections, caseRecords, problemLabel, patients.size > 1, careInForm,
  )
  const citedLabels = new Set(result.usedSources.map(({ origin, label }) => `${origin}:${label}`))
  const sources = context.sources.filter(({ origin, label }) => citedLabels.has(`${origin}:${label}`) || label === selectedForm?.sourceLabel)
  if (result.usedPastedCase && requirements.trim()) sources.push({ origin: 'note', label: 'Opis przypadku wklejony w wymaganiach' })
  let documentSections = sections
  if (selectedForm) {
    const assembled = assembleEssayForm(selectedForm, result.formAnswers, result.formTables, carePlans, careIntroduction)
    if (assembled.gaps.length) return { ...draft, gaps: assembled.gaps }
    if (diagnosisRange && (plans.length < diagnosisRange.min || plans.length > diagnosisRange.max)) {
      const required = diagnosisRange.min === diagnosisRange.max ? diagnosisRange.min : `${diagnosisRange.min}–${diagnosisRange.max}`
      return { ...draft, gaps: [`Wymagania określają ${required} diagnoz, a odpowiedź zawiera ${plans.length}.`] }
    }
    const conclusion = sections.findIndex(({ title }) => /^(?:wnioski|podsumowanie)(?:\s|$)/iu.test(title))
    const position = conclusion < 0 ? sections.length : conclusion
    documentSections = [...sections.slice(0, position), ...assembled.sections, ...sections.slice(position)]
  }
  const countedSections = selectedForm ? documentSections : sections
  const words = countedSections.flatMap(({ title, paragraphs, tables }) => [title, ...paragraphs, ...(tables ?? []).flat(2)])
    .join(' ').trim().split(/\s+/).length
  if (words > ESSAY_MAX_WORDS) throw new Error('Praca przekracza limit długości. Zawęź zakres pracy.')
  const editorContent = buildEssayDocument(topic, documentSections)
  if (editorContent.length > ESSAY_DOCUMENT_CHARS) throw new Error('Dokument przekracza limit rozmiaru. Zawęź temat lub skróć plan.')
  return { ...draft, editorContent, documentId: randomUUID(), documentTopic: topic, cover: result.cover, sources, gaps: [] }
}
