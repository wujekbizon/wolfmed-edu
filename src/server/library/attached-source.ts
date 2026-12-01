import 'server-only'
import { and, eq, inArray } from 'drizzle-orm'
import { db } from '@/server/db/index'
import { materials, notes } from '@/server/db/schema'
import { getLexicalContent } from '@/helpers/getLexicalContent'
import { isExtractableMaterial } from '@/helpers/isExtractableMaterial'
import type { ContextChunk, ExplicitSourceSelection, RetrievedContext } from '@/types/retrievalTypes'

/**
 * Loads whole notes and materials the student attached by name.
 *
 * Whole, not retrieved: „@skrypt /podsumuj" has to summarise the document, and
 * chunk retrieval would hand it whichever passages matched the query instead.
 * The student already did the selecting — that is what an attachment is.
 *
 * A material with no extracted text yields nothing here; the caller falls back
 * to shipping the file, as it did before extraction existed.
 */
export async function getAttachedSourceText(
  userId: string,
  sourceIds: string[],
  selection?: ExplicitSourceSelection
): Promise<RetrievedContext> {
  const noteIds = [...new Set(selection?.noteIds ?? sourceIds)]
  const materialIds = [...new Set(selection?.materialIds ?? sourceIds)]
  if (!noteIds.length && !materialIds.length) return { chunks: [], sources: [], hasCanonical: false }

  const [attachedNotes, attachedMaterials] = await Promise.all([
    noteIds.length ? db
      .select({ id: notes.id, title: notes.title, content: notes.content })
      .from(notes)
      .where(and(eq(notes.userId, userId), inArray(notes.id, noteIds))) : Promise.resolve([]),
    materialIds.length ? db
      .select({ id: materials.id, title: materials.title, text: materials.extractedText, type: materials.type })
      .from(materials)
      .where(and(eq(materials.userId, userId), inArray(materials.id, materialIds))) : Promise.resolve([]),
  ])

  if (selection) {
    if (attachedNotes.length !== noteIds.length) throw new Error('Wybrana notatka została usunięta lub jest niedostępna.')
    if (attachedMaterials.length !== materialIds.length) throw new Error('Wybrany materiał został usunięty lub jest niedostępny.')
    attachedNotes.sort((a, b) => noteIds.indexOf(a.id) - noteIds.indexOf(b.id))
    attachedMaterials.sort((a, b) => materialIds.indexOf(a.id) - materialIds.indexOf(b.id))
    for (const material of attachedMaterials) {
      if (!isExtractableMaterial(material.type)) throw new Error('Wybierz plik PDF lub TXT.')
      if (!material.text?.trim()) throw new Error(`Materiał „${material.title}” nie jest jeszcze przygotowany do użycia.`)
    }
  }

  const chunks: ContextChunk[] = [
    ...attachedNotes.map((note) => {
      const text = getLexicalContent(typeof note.content === 'string' ? note.content : JSON.stringify(note.content))
      if (selection && !text.trim()) throw new Error(`Notatka „${note.title}” nie zawiera tekstu. Uzupełnij ją lub usuń z wyboru.`)
      return { text, origin: 'note' as const, label: note.title }
    }),
    ...attachedMaterials
      .filter((material) => Boolean(material.text))
      .map((material) => ({
        text: material.text!,
        origin: 'material' as const,
        label: material.title,
      })),
  ].filter((chunk) => chunk.text.trim().length > 0)

  return {
    chunks,
    sources: chunks.map(({ label, origin }) => ({ label, origin })),
    // The corpus was deliberately not consulted. Not a failure — the student
    // chose this source, so the caller must not treat it as a missing curriculum.
    hasCanonical: true,
  }
}
