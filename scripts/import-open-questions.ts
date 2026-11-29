import { readFile } from 'node:fs/promises'
import postgres from 'postgres'
import { openQuestionBankSchema } from '../src/server/learning/openQuestionBankSchema'
import { CATEGORY_METADATA } from '../src/constants/categoryMetadata'

const [mode, inputFile, ...extra] = process.argv.slice(2)
if (mode !== '--apply' || extra.length) {
  throw new Error('Usage: import-open-questions.ts --apply [bank.json]')
}

const bankFile = inputFile ?? new URL('../data/pielegniarstwo-internistyczne.json', import.meta.url)
const bank = openQuestionBankSchema.parse(JSON.parse(await readFile(bankFile, 'utf8')))
if (CATEGORY_METADATA[bank.category]?.course !== bank.course) {
  throw new Error(`Unknown category for course ${bank.course}: ${bank.category}`)
}
if (new Set(bank.questions.map(({ number }) => number)).size !== bank.questions.length) {
  throw new Error('Question numbers must be unique within the category.')
}

const rows = bank.questions.map(({ number, topics, ...data }) => ({
  meta: { course: bank.course, category: bank.category, number, topics },
  data,
}))

const connectionString = process.env.NEON_DATABASE_URL
if (!connectionString) throw new Error('NEON_DATABASE_URL is not set')
const sql = postgres(connectionString, { ssl: 'require', max: 1 })

try {
  await sql.begin(async (tx) => {
    await tx`
      INSERT INTO wolfmed_open_questions AS existing (meta, data)
      SELECT entry->'meta', entry->'data'
      FROM jsonb_array_elements(${sql.json(rows)}::jsonb) AS items(entry)
      ON CONFLICT ((meta->>'course'), (meta->>'category'), ((meta->>'number')::integer))
      DO UPDATE SET meta = EXCLUDED.meta, data = EXCLUDED.data, "updatedAt" = now()
      WHERE (existing.meta, existing.data) IS DISTINCT FROM (EXCLUDED.meta, EXCLUDED.data)
    `
  })
  console.log(`Imported ${rows.length} open questions for ${bank.category}.`)
} finally {
  await sql.end()
}
