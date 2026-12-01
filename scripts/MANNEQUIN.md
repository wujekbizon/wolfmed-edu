# Exam mannequin

The React SVG uses paths in `src/constants/mannequinRegions.ts` keyed by
`BodyZone`. The SVG and zone picker share the assignment callback. Skin and
whole-body assignments use the picker.

## Authoring answers

The mannequin step only grades interventions that carry `exam.bodyZone` in
`data/diagnozy.json`. Without it, the intervention is skipped at grading time.

```bash
node scripts/suggest-body-zones.mjs --resuggest   # → data/body-zones-review.csv
#   Correct the finalZone column in Excel.
#   Blank = no body site (education, emotional support) — that's expected.

node scripts/apply-body-zones.mjs --dry-run       # reports counts, writes nothing
node scripts/apply-body-zones.mjs                 # → data/diagnozy.json
npx tsx scripts/seed-diagnozy.ts                  # validates, then loads the table
```

- Without `--resuggest` the script **keeps** values already in `diagnozy.json`.
  After changing the rules in `lib/bodyZoneRules.mjs` you want `--resuggest`, or
  the old values stay put. The `previousZone` column shows what each row replaces.
- `apply` matches rows on `slug` + `index` **and verifies the intervention text**,
  so a stale CSV aborts instead of writing zones onto the wrong interventions.
- The CSV is gitignored — it's a working file, regenerated in a second.
- `seed-diagnozy.ts` runs `TRUNCATE` and re-inserts. Ids and slugs are preserved,
  so user progress and attempt history (keyed on `diagnozaSlug`) survive.
