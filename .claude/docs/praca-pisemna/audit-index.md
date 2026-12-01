# Praca pisemna on /panel/nauka

Inspected `8729141c21b18cde7eeed1789614ca1ffcfcc59f` with a dirty working tree. Source anchors refer to the working tree.

## Frame map

[Open the editable canvas](praca-pisemna.excalidraw)

- 00 · Overview
- 01 · Open and edit the cell
- 02 · Select and prepare sources
- 03 · Generate the document
- 04 · Save, sync and export
- 05 · Open or manage the library copy

Solid arrows show calls, returns and local steps. Dashed arrows show deferred work. Error branches return through the initiating action.

## Source index

| Node | Symbol | Source |
| --- | --- | --- |
| O1 | `AddCell` | [src/components/cells/AddCell.tsx:12](../../../src/components/cells/AddCell.tsx#L12) |
| O2 | `EssayMaterials` | [src/components/cells/essay/EssayMaterials.tsx:15](../../../src/components/cells/essay/EssayMaterials.tsx#L15) |
| O3 | `generateEssayAction` | [src/actions/essay-generate.ts:14](../../../src/actions/essay-generate.ts#L14) |
| O4 | `insertWrittenWork` | [src/server/essays/writtenWorkQueries.ts:25](../../../src/server/essays/writtenWorkQueries.ts#L25) |
| O5 | `useEssayCell` | [src/hooks/useEssayCell.ts:27](../../../src/hooks/useEssayCell.ts#L27) |
| O6 | `SaveCellsButton / EssayDownload` | [src/components/cells/SaveCellsButton.tsx:11](../../../src/components/cells/SaveCellsButton.tsx#L11) |
| B1 | `NaukaCellsSection` | [src/components/NaukaCellsSection.tsx:7](../../../src/components/NaukaCellsSection.tsx#L7) |
| B2 | `getEssayResources` | [src/server/essays/getEssayResources.ts:7](../../../src/server/essays/getEssayResources.ts#L7) |
| B3 | `CellList` | [src/components/cells/CellList.tsx:31](../../../src/components/cells/CellList.tsx#L31) |
| B4 | `AddCell / CellContent` | [src/components/cells/AddCell.tsx:21](../../../src/components/cells/AddCell.tsx#L21) |
| B5 | `EssayCell / useEssayCell` | [src/components/cells/essay/EssayCell.tsx:24](../../../src/components/cells/essay/EssayCell.tsx#L24) |
| B6 | `EssayBriefForm / EssayPlan` | [src/components/cells/essay/EssayPlan.tsx:13](../../../src/components/cells/essay/EssayPlan.tsx#L13) |
| B7 | `EssayAttachments / EssayCell` | [src/components/cells/essay/EssayCell.tsx:26](../../../src/components/cells/essay/EssayCell.tsx#L26) |
| B8 | `EssayCell` | [src/components/cells/essay/EssayCell.tsx:47](../../../src/components/cells/essay/EssayCell.tsx#L47) |
| B9 | `generateEssayAction` | [src/actions/essay-generate.ts:14](../../../src/actions/essay-generate.ts#L14) |
| B10 | `useEssayActionResult / applyResult` | [src/hooks/useEssayActionResult.ts:9](../../../src/hooks/useEssayActionResult.ts#L9) |
| B11 | `applyResult` | [src/hooks/useEssayCell.ts:27](../../../src/hooks/useEssayCell.ts#L27) |
| B12 | `EssayText` | [src/components/cells/essay/EssayText.tsx:14](../../../src/components/cells/essay/EssayText.tsx#L14) |
| B13 | `useCellsStore.updateCell` | [src/store/useCellsStore.ts:149](../../../src/store/useCellsStore.ts#L149) |
| S1 | `EssayMaterials` | [src/components/cells/essay/EssayMaterials.tsx:15](../../../src/components/cells/essay/EssayMaterials.tsx#L15) |
| S2 | `getEssaySourcesAction` | [src/actions/essay-resources.ts:9](../../../src/actions/essay-resources.ts#L9) |
| S3 | `EssayMaterials.toggle` | [src/components/cells/essay/EssayMaterials.tsx:41](../../../src/components/cells/essay/EssayMaterials.tsx#L41) |
| S4 | `EssayMaterialRow` | [src/components/cells/essay/EssayMaterialRow.tsx:16](../../../src/components/cells/essay/EssayMaterialRow.tsx#L16) |
| S5 | `prepareEssayMaterialAction` | [src/actions/prepare-essay-material.ts:14](../../../src/actions/prepare-essay-material.ts#L14) |
| S6 | `prepareEssayMaterialAction` | [src/actions/prepare-essay-material.ts:19](../../../src/actions/prepare-essay-material.ts#L19) |
| S7 | `syncMaterialChunks` | [src/server/library/sync-material.ts:36](../../../src/server/library/sync-material.ts#L36) |
| S8 | `claimMaterialPreparation` | [src/server/library/claimMaterialPreparation.ts:7](../../../src/server/library/claimMaterialPreparation.ts#L7) |
| S9 | `extractDocumentText` | [src/server/library/extract.ts:28](../../../src/server/library/extract.ts#L28) |
| S10 | `syncMaterialChunks` | [src/server/library/sync-material.ts:51](../../../src/server/library/sync-material.ts#L51) |
| S11 | `indexSource / embedPendingChunks` | [src/server/library/sync-material.ts:57](../../../src/server/library/sync-material.ts#L57) |
| S12 | `GET` | [src/app/api/cron/library-index/route.ts:14](../../../src/app/api/cron/library-index/route.ts#L14) |
| S13 | `fetchEssayMaterialStatuses` | [src/helpers/fetchEssayMaterialStatuses.ts:3](../../../src/helpers/fetchEssayMaterialStatuses.ts#L3) |
| S14 | `GET` | [src/app/api/essay/material-status/route.ts:6](../../../src/app/api/essay/material-status/route.ts#L6) |
| S15 | `EssayAttachments` | [src/components/cells/essay/EssayAttachments.tsx:10](../../../src/components/cells/essay/EssayAttachments.tsx#L10) |
| G1 | `EssayCell` | [src/components/cells/essay/EssayCell.tsx:47](../../../src/components/cells/essay/EssayCell.tsx#L47) |
| G2 | `generateEssayAction` | [src/actions/essay-generate.ts:14](../../../src/actions/essay-generate.ts#L14) |
| G3 | `readEssayForm / readEssayAttachments` | [src/server/essays/readEssayAttachments.ts:10](../../../src/server/essays/readEssayAttachments.ts#L10) |
| G4 | `extractDocumentBytes` | [src/server/library/extract.ts:40](../../../src/server/library/extract.ts#L40) |
| G5 | `collectEssayContext / retrieveContext` | [src/server/essays/collectEssayContext.ts:8](../../../src/server/essays/collectEssayContext.ts#L8) |
| G6 | `getAttachedSourceText / retrieveContexts` | [src/server/retrieval/context.ts:36](../../../src/server/retrieval/context.ts#L36) |
| G7 | `writeEssay` | [src/server/essays/writeEssay.ts:20](../../../src/server/essays/writeEssay.ts#L20) |
| G8 | `generateEssayJson` | [src/server/essays/generateEssayJson.ts:8](../../../src/server/essays/generateEssayJson.ts#L8) |
| G9 | `generateEssayJson` | [src/server/essays/generateEssayJson.ts:30](../../../src/server/essays/generateEssayJson.ts#L30) |
| G10 | `writeEssay` | [src/server/essays/writeEssay.ts:36](../../../src/server/essays/writeEssay.ts#L36) |
| G11 | `generateEssayAction` | [src/actions/essay-generate.ts:23](../../../src/actions/essay-generate.ts#L23) |
| G12 | `insertWrittenWork` | [src/server/essays/writtenWorkQueries.ts:25](../../../src/server/essays/writtenWorkQueries.ts#L25) |
| G13 | `generateEssayAction` | [src/actions/essay-generate.ts:38](../../../src/actions/essay-generate.ts#L38) |
| G14 | `useEssayActionResult` | [src/hooks/useEssayActionResult.ts:9](../../../src/hooks/useEssayActionResult.ts#L9) |
| P1 | `EssayText` | [src/components/cells/essay/EssayText.tsx:14](../../../src/components/cells/essay/EssayText.tsx#L14) |
| P2 | `SaveCellsButton` | [src/components/cells/SaveCellsButton.tsx:64](../../../src/components/cells/SaveCellsButton.tsx#L64) |
| P3 | `saveCellsAction` | [src/actions/cells.ts:11](../../../src/actions/cells.ts#L11) |
| P4 | `saveUserCellsList` | [src/server/queries.ts:1681](../../../src/server/queries.ts#L1681) |
| P5 | `CellsConflictBanner` | [src/components/cells/CellsConflictBanner.tsx:6](../../../src/components/cells/CellsConflictBanner.tsx#L6) |
| P6 | `SyncCellsButton` | [src/components/cells/SyncCellsButton.tsx:9](../../../src/components/cells/SyncCellsButton.tsx#L9) |
| P7 | `syncCellsAction` | [src/actions/cells.ts:88](../../../src/actions/cells.ts#L88) |
| P8 | `getUserCellsList` | [src/server/queries.ts:1675](../../../src/server/queries.ts#L1675) |
| P9 | `EssayDownload` | [src/components/cells/essay/EssayDownload.tsx:13](../../../src/components/cells/essay/EssayDownload.tsx#L13) |
| P10 | `downloadEssayPdfAction` | [src/actions/essay-download.ts:9](../../../src/actions/essay-download.ts#L9) |
| P11 | `renderEssayPdf` | [src/server/essays/pdf/renderEssayPdf.tsx:30](../../../src/server/essays/pdf/renderEssayPdf.tsx#L30) |
| P12 | `EssayDownload` | [src/components/cells/essay/EssayDownload.tsx:17](../../../src/components/cells/essay/EssayDownload.tsx#L17) |
| L1 | `EssayText / WrittenWorksList` | [src/components/cells/essay/EssayText.tsx:33](../../../src/components/cells/essay/EssayText.tsx#L33) |
| L2 | `NaukaHubContent` | [src/components/NaukaHubContent.tsx:19](../../../src/components/NaukaHubContent.tsx#L19) |
| L3 | `NaukaWrittenWorksSection` | [src/components/NaukaWrittenWorksSection.tsx:4](../../../src/components/NaukaWrittenWorksSection.tsx#L4) |
| L4 | `WrittenWorkSection` | [src/components/WrittenWorkSection.tsx:6](../../../src/components/WrittenWorkSection.tsx#L6) |
| L5 | `getWrittenWork / listWrittenWorks` | [src/server/essays/writtenWorkQueries.ts:7](../../../src/server/essays/writtenWorkQueries.ts#L7) |
| L6 | `WrittenWorkEditor` | [src/components/WrittenWorkEditor.tsx:18](../../../src/components/WrittenWorkEditor.tsx#L18) |
| L7 | `updateWrittenWorkAction` | [src/actions/written-works.ts:15](../../../src/actions/written-works.ts#L15) |
| L8 | `updateWrittenWork` | [src/server/essays/writtenWorkQueries.ts:29](../../../src/server/essays/writtenWorkQueries.ts#L29) |
| L9 | `DeleteWrittenWork` | [src/components/DeleteWrittenWork.tsx:12](../../../src/components/DeleteWrittenWork.tsx#L12) |
| L10 | `deleteWrittenWorkAction` | [src/actions/written-works.ts:45](../../../src/actions/written-works.ts#L45) |
| L11 | `deleteWrittenWork` | [src/server/essays/writtenWorkQueries.ts:37](../../../src/server/essays/writtenWorkQueries.ts#L37) |

## Handoffs and observations

- **B1–B8.** [NaukaPage](../../../src/app/panel/nauka/page.tsx#L19) → [NaukaHubContent](../../../src/components/NaukaHubContent.tsx#L19) → Pracownia AI workspace. The board section reads the saved board and eligible courses. [CellContent](../../../src/components/cells/CellContent.tsx#L15) mounts the essay editor after the workspace opens. [EssayBriefForm](../../../src/components/cells/essay/EssayBriefForm.tsx#L13) and Plan share the same generation action. Only the brief, plan, source IDs and document travel in the board snapshot. Local file bytes and the form selection live in React state.
- **S1–S14.** The picker uses a 30 s stale time. Status refresh checks the authenticated account against the query user ID and looks up only requested, owned material IDs. Ready means nonblank extracted text, even when indexing has failed. The worker writes indexed/text before chunking and embedding, so a later indexing failure can leave reusable text. Fresh work that another invocation already claimed exits. Manual preparation queues the worker after response. The shared material-upload path can also queue it after the file and quota transaction commits. The scheduled endpoint retries pending/failed items. See [getEssayMaterialSummaries](../../../src/server/essays/getEssayMaterialSummaries.ts#L7), [uploadMaterialAction](../../../src/actions/upload-material.ts#L15), [saveUploadedMaterial](../../../src/server/library/saveUploadedMaterial.ts#L9) and [syncMaterialChunks](../../../src/server/library/sync-material.ts#L36).
- **G2–G10.** The action parses the [brief and draft schemas](../../../src/server/schema.ts#L452) before the course gate. [requireEssayAccess](../../../src/server/essays/requireEssayAccess.ts#L7) checks enrollment and matching course Premium before the rate limit. [readEssayForm](../../../src/server/essays/readEssayForm.ts#L9) checks the selected DOCX and recognizable fields. [getAttachedSourceText](../../../src/server/library/attached-source.ts#L19) requires selected owned rows and usable text before [strict corpus retrieval](../../../src/server/retrieval/readCorpus.ts#L7). Corpus search uses only the topic. Prompt content includes requirements, plan, template, selected evidence and optional patient/form guidance. Student memory and implicit library search are outside this path. Total context is capped at 200,000 characters. Output is validated against [EssayTextResponse](../../../src/server/schema.ts#L543), plan alignment where applicable, patient/care-plan structure, form coverage, required diagnoses and size limits. The model sees one generation request with one configured attempt. PDF attachment extraction can make separate model calls.
- **G7–G10.** The pre-model guard stops when both source chunks and requirements are empty. Nonblank requirements alone can reach Gemini, which can return `no_source` or gaps. This is the precise implementation boundary for the repository’s source-grounding expectation. Whether requirements-only output remains grounded depends on the submitted evidence and model response. Development diagnostics log the assembled prompt and raw model output, including any attached source text supplied to the prompt.
- **B9–B13, G11–G14, L4–L11.** The library insert and route revalidation happen before the browser compares the original input with its current draft. A stale response can leave a library copy without replacing the cell. Gap results keep previous editor content, document ID, cover and sources. Regeneration creates a new UUID. Cell edits use the versioned board write. Library edits and deletion use owned row mutations, so the two copies can diverge. See [applyResult](../../../src/hooks/useEssayCell.ts#L27) and the [written works queries](../../../src/server/essays/writtenWorkQueries.ts#L19).
- **P2–P12.** The [save result handler](../../../src/components/cells/SaveCellsButton.tsx#L30) keeps newer local edits dirty. A confirmed sync replaces the local snapshot and clears dirty/conflict state. PDF export uses the submitted editor snapshot and requires enrollment plus its own rate bucket. The server renders and caps the PDF, and the browser downloads the decoded response.
- **L1–L5.** The preview opens through the library/works query on `/panel/nauka`. [WrittenWorkPage](../../../src/app/panel/nauka/prace/%5BworkId%5D/page.tsx#L6) redirects the direct work URL to the same preview. Opening, editing and deletion scope database access by signed-in user and work ID.

## Open questions

- Is the written works schema deployed in the target database?
- How often do requirements-only requests produce gap-free text?
- Are development logs containing attachments retained or shared?

## Verification

Parsed the saved scene, checked frame membership and bounds, connector bindings, and source anchors. Visual import in Excalidraw remains unverified.

