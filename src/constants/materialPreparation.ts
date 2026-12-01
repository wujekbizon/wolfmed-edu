// Basic plans include the 20 MB of storage the course was sold with, but not the
// Gemini call that reads a PDF. Set at upload rather than skipped silently: left
// as 'pending' the cron would extract it within a day, and the cost would arrive
// detached from the upload that caused it.
export const UNINDEXED_STATUS = 'not_indexed'

// PDF and TXT yield text. The uploader also accepts video/mp4 and
// application/json; both are marked unindexable on arrival.
export const EXTRACTABLE_MIME_TYPES = ['application/pdf', 'text/plain'] as const

export const EXTRACTION_MODEL = 'gemini-3.5-flash-lite'

// A 4 MB PDF (the uploader's ceiling) of dense text lands well inside this.
export const EXTRACTION_MAX_OUTPUT_TOKENS = 32_000

// Shorter than this and the file yielded nothing usable — an image-only page
// the model could not read, or an empty document. Marked failed, not indexed,
// so it is visible rather than silently searchable-as-nothing.
export const MIN_EXTRACTED_CHARS = 40

// How many stalled materials one backstop run picks up. Bounded so a run cannot
// exceed the function timeout.
export const EXTRACTION_SWEEP_BATCH = 5

export const MATERIAL_PREPARATION_RETRY_MINUTES = 5
export const MATERIAL_EXTRACTION_TIMEOUT_MS = 120_000
export const MATERIAL_PDF_LIMIT = '4MB'
export const MATERIAL_TXT_LIMIT = '1MB'
export const MATERIAL_TXT_MAX_BYTES = 1024 * 1024
