# AI Asystent on /panel/nauka

Inspected revision `8729141c21b18cde7eeed1789614ca1ffcfcc59f`. The working tree was dirty. Source anchors refer to the inspected working tree.

## Diagram map

- [Overview](overview.excalidraw)
- [Cell entry, submit and storage](cell.excalidraw)
- [Authorization, attachments and routing](routing.excalidraw)
- [Grounded tutor and missing sources](grounded.excalidraw)
- [Student memory and clarification](memory.excalidraw)
- [Commands and generated cells](commands.excalidraw)
- [Generated plan to audio](lecture.excalidraw)

Dashed connectors mark deferred handoffs. The cell invokes Next.js Server Actions for tutor turns, board writes, deck creation and lecture generation. Resource autocomplete calls an explicit GET endpoint.

## Source index

| Scene | ID | Symbol | Source |
| --- | --- | --- | --- |
| overview | A1 | `RagCell` | [src/components/cells/RagCell.tsx:6](../../../src/components/cells/RagCell.tsx#L6) |
| overview | A2 | `useRagCellForm` | [src/hooks/useRagCellForm.ts:18](../../../src/hooks/useRagCellForm.ts#L18) |
| overview | A3 | `askRagQuestion` | [src/actions/rag-actions.ts:144](../../../src/actions/rag-actions.ts#L144) |
| overview | R1 | `parseMcpCommands` | [src/actions/rag-actions.ts:201](../../../src/actions/rag-actions.ts#L201) |
| overview | G1 | `retrieveContext` | [src/actions/rag-actions.ts:482](../../../src/actions/rag-actions.ts#L482) |
| overview | M1 | `buildSelfStateContext` | [src/server/memory/buildSelfStateContext.ts:10](../../../src/server/memory/buildSelfStateContext.ts#L10) |
| overview | T1 | `executeToolWithContent` | [src/server/vertex-rag/generate.ts:132](../../../src/server/vertex-rag/generate.ts#L132) |
| overview | A4 | `useRagCellConversation` | [src/hooks/useRagCellConversation.ts:18](../../../src/hooks/useRagCellConversation.ts#L18) |
| overview | T2 | `useRagToolResults` | [src/hooks/useRagToolResults.ts:7](../../../src/hooks/useRagToolResults.ts#L7) |
| overview | L1 | `useLectureGeneration` | [src/hooks/useLectureGeneration.ts:10](../../../src/hooks/useLectureGeneration.ts#L10) |
| cell | B1 | `NaukaCellsSection` | [src/components/NaukaCellsSection.tsx:7](../../../src/components/NaukaCellsSection.tsx#L7) |
| cell | B2 | `CellList` | [src/components/cells/CellList.tsx:31](../../../src/components/cells/CellList.tsx#L31) |
| cell | B3 | `AddCell` | [src/components/cells/AddCell.tsx:21](../../../src/components/cells/AddCell.tsx#L21) |
| cell | B4 | `CellContent` | [src/components/cells/CellContent.tsx:15](../../../src/components/cells/CellContent.tsx#L15) |
| cell | A1 | `RagCell` | [src/components/cells/RagCell.tsx:6](../../../src/components/cells/RagCell.tsx#L6) |
| cell | B5 | `useResourceAutocomplete` | [src/hooks/useResourceAutocomplete.ts:8](../../../src/hooks/useResourceAutocomplete.ts#L8) |
| cell | B6 | `GET` | [src/app/api/mcp/resources/route.ts:6](../../../src/app/api/mcp/resources/route.ts#L6) |
| cell | B7 | `RagComposer` | [src/components/cells/RagComposer.tsx:12](../../../src/components/cells/RagComposer.tsx#L12) |
| cell | B8 | `useRagAutoSubmit` | [src/hooks/useRagAutoSubmit.ts:14](../../../src/hooks/useRagAutoSubmit.ts#L14) |
| cell | A2 | `useRagCellForm` | [src/hooks/useRagCellForm.ts:18](../../../src/hooks/useRagCellForm.ts#L18) |
| cell | A3 | `askRagQuestion` | [src/actions/rag-actions.ts:144](../../../src/actions/rag-actions.ts#L144) |
| cell | B9 | `RagCellForm` | [src/components/cells/RagCellForm.tsx:10](../../../src/components/cells/RagCellForm.tsx#L10) |
| cell | A4 | `useRagCellConversation` | [src/hooks/useRagCellConversation.ts:18](../../../src/hooks/useRagCellConversation.ts#L18) |
| cell | B10 | `useAttachExplanationToMindMap` | [src/hooks/useAttachExplanationToMindMap.ts:18](../../../src/hooks/useAttachExplanationToMindMap.ts#L18) |
| cell | B11 | `useCellsStore` | [src/store/useCellsStore.ts:149](../../../src/store/useCellsStore.ts#L149) |
| cell | B12 | `SaveCellsButton` | [src/components/cells/SaveCellsButton.tsx:11](../../../src/components/cells/SaveCellsButton.tsx#L11) |
| cell | B13 | `saveCellsAction / syncCellsAction` | [src/actions/cells.ts:11](../../../src/actions/cells.ts#L11) |
| cell | B14 | `saveUserCellsList` | [src/server/queries.ts:1681](../../../src/server/queries.ts#L1681) |
| cell | B15 | `SideAIInput` | [src/components/SideAIInput.tsx:16](../../../src/components/SideAIInput.tsx#L16) |
| cell | B16 | `handleExplain` | [src/components/cells/MindMapCell.tsx:30](../../../src/components/cells/MindMapCell.tsx#L30) |
| routing | A2 | `useRagCellForm` | [src/hooks/useRagCellForm.ts:18](../../../src/hooks/useRagCellForm.ts#L18) |
| routing | A3 | `askRagQuestion` | [src/actions/rag-actions.ts:144](../../../src/actions/rag-actions.ts#L144) |
| routing | R2 | `checkRateLimit` | [src/lib/rateLimit.ts:104](../../../src/lib/rateLimit.ts#L104) |
| routing | R3 | `RagQuerySchema` | [src/server/schema.ts:1134](../../../src/server/schema.ts#L1134) |
| routing | R1 | `parseMcpCommands` | [src/actions/rag-actions.ts:201](../../../src/actions/rag-actions.ts#L201) |
| routing | R4 | `resolveDisplayNameToUri` | [src/actions/rag-actions.ts:52](../../../src/actions/rag-actions.ts#L52) |
| routing | R5 | `fetchResourceContent` | [src/actions/rag-actions.ts:96](../../../src/actions/rag-actions.ts#L96) |
| routing | R6 | `askRagQuestion` | [src/actions/rag-actions.ts:286](../../../src/actions/rag-actions.ts#L286) |
| routing | R7 | `startTutorTurnTrace` | [src/server/memory/recordTutorTurnTrace.ts:11](../../../src/server/memory/recordTutorTurnTrace.ts#L11) |
| routing | R8 | `classifyTutorIntent / resolveTutorRoute` | [src/actions/rag-actions.ts:383](../../../src/actions/rag-actions.ts#L383) |
| routing | R9 | `askRagQuestion` | [src/actions/rag-actions.ts:388](../../../src/actions/rag-actions.ts#L388) |
| routing | G1 | `retrieveContext` | [src/actions/rag-actions.ts:482](../../../src/actions/rag-actions.ts#L482) |
| routing | M1 | `buildSelfStateContext` | [src/server/memory/buildSelfStateContext.ts:10](../../../src/server/memory/buildSelfStateContext.ts#L10) |
| routing | R10 | `RagComposer` | [src/components/cells/RagComposer.tsx:41](../../../src/components/cells/RagComposer.tsx#L41) |
| routing | R11 | `resolveDisplayNameToUri` | [src/actions/rag-actions.ts:59](../../../src/actions/rag-actions.ts#L59) |
| routing | R12 | `fetchResourceContent` | [src/actions/rag-actions.ts:99](../../../src/actions/rag-actions.ts#L99) |
| routing | R13 | `checkRateLimit` | [src/lib/rateLimit.ts:128](../../../src/lib/rateLimit.ts#L128) |
| grounded | G2 | `buildStaticPrefix / buildMemoryTail` | [src/actions/rag-actions.ts:471](../../../src/actions/rag-actions.ts#L471) |
| grounded | G1 | `retrieveContext` | [src/actions/rag-actions.ts:482](../../../src/actions/rag-actions.ts#L482) |
| grounded | G3 | `getAttachedSourceText` | [src/server/library/attached-source.ts:19](../../../src/server/library/attached-source.ts#L19) |
| grounded | G4 | `readCorpus / readPersonal` | [src/server/retrieval/context.ts:49](../../../src/server/retrieval/context.ts#L49) |
| grounded | G5 | `retrieveContexts / retrieveLibrary` | [src/server/retrieval/readCorpus.ts:14](../../../src/server/retrieval/readCorpus.ts#L14) |
| grounded | G6 | `recordTutorRetrievalTrace` | [src/actions/rag-actions.ts:491](../../../src/actions/rag-actions.ts#L491) |
| grounded | G7 | `askRagQuestion` | [src/actions/rag-actions.ts:503](../../../src/actions/rag-actions.ts#L503) |
| grounded | G8 | `generateGroundedAnswer` | [src/server/vertex-rag/generate.ts:69](../../../src/server/vertex-rag/generate.ts#L69) |
| grounded | G9 | `generateGroundedAnswer` | [src/server/vertex-rag/generate.ts:82](../../../src/server/vertex-rag/generate.ts#L82) |
| grounded | G10 | `useRagCellForm` | [src/hooks/useRagCellForm.ts:18](../../../src/hooks/useRagCellForm.ts#L18) |
| grounded | G11 | `recordTutorModelTrace` | [src/actions/rag-actions.ts:528](../../../src/actions/rag-actions.ts#L528) |
| grounded | G12 | `askRagQuestion` | [src/actions/rag-actions.ts:539](../../../src/actions/rag-actions.ts#L539) |
| memory | R8 | `classifyTutorIntent / resolveTutorRoute` | [src/actions/rag-actions.ts:383](../../../src/actions/rag-actions.ts#L383) |
| memory | R9 | `askRagQuestion` | [src/actions/rag-actions.ts:388](../../../src/actions/rag-actions.ts#L388) |
| memory | M1 | `buildSelfStateContext` | [src/server/memory/buildSelfStateContext.ts:10](../../../src/server/memory/buildSelfStateContext.ts#L10) |
| memory | M2 | `reconcileStudentMemory` | [src/actions/rag-actions.ts:406](../../../src/actions/rag-actions.ts#L406) |
| memory | M3 | `reconcileStudentMemory` | [src/server/memory/reconcileStudentMemory.ts:15](../../../src/server/memory/reconcileStudentMemory.ts#L15) |
| memory | M4 | `askRagQuestion` | [src/actions/rag-actions.ts:415](../../../src/actions/rag-actions.ts#L415) |
| memory | M5 | `answerFromMemory` | [src/server/vertex-rag/generate.ts:30](../../../src/server/vertex-rag/generate.ts#L30) |
| memory | M6 | `answerFromMemory` | [src/server/vertex-rag/generate.ts:37](../../../src/server/vertex-rag/generate.ts#L37) |
| memory | M7 | `askRagQuestion` | [src/actions/rag-actions.ts:464](../../../src/actions/rag-actions.ts#L464) |
| memory | A4 | `useRagCellConversation` | [src/hooks/useRagCellConversation.ts:18](../../../src/hooks/useRagCellConversation.ts#L18) |
| memory | M8 | `recordTutorModelTrace` | [src/actions/rag-actions.ts:454](../../../src/actions/rag-actions.ts#L454) |
| commands | T3 | `askRagQuestion` | [src/actions/rag-actions.ts:286](../../../src/actions/rag-actions.ts#L286) |
| commands | T4 | `retrieveContext` | [src/actions/rag-actions.ts:319](../../../src/actions/rag-actions.ts#L319) |
| commands | T1 | `executeToolWithContent` | [src/server/vertex-rag/generate.ts:132](../../../src/server/vertex-rag/generate.ts#L132) |
| commands | T5 | `executeToolWithContent` | [src/server/vertex-rag/generate.ts:195](../../../src/server/vertex-rag/generate.ts#L195) |
| commands | T6 | `executeToolLocally` | [src/server/tools/executor.ts:160](../../../src/server/tools/executor.ts#L160) |
| commands | T7 | `diagramTool` | [src/server/tools/executor.ts:359](../../../src/server/tools/executor.ts#L359) |
| commands | T8 | `executeToolWithContent` | [src/server/vertex-rag/generate.ts:236](../../../src/server/vertex-rag/generate.ts#L236) |
| commands | T9 | `executeToolWithContent` | [src/server/vertex-rag/generate.ts:256](../../../src/server/vertex-rag/generate.ts#L256) |
| commands | T10 | `askRagQuestion` | [src/actions/rag-actions.ts:353](../../../src/actions/rag-actions.ts#L353) |
| commands | T2 | `useRagToolResults` | [src/hooks/useRagToolResults.ts:7](../../../src/hooks/useRagToolResults.ts#L7) |
| commands | T11 | `useInsertGeneratedCell` | [src/hooks/useInsertGeneratedCell.ts:17](../../../src/hooks/useInsertGeneratedCell.ts#L17) |
| commands | T12 | `createGeneratedDeckAction` | [src/actions/flashcardDecks.ts:22](../../../src/actions/flashcardDecks.ts#L22) |
| commands | T13 | `useInsertGeneratedCell` | [src/hooks/useInsertGeneratedCell.ts:34](../../../src/hooks/useInsertGeneratedCell.ts#L34) |
| commands | T14 | `useRagCellForm` | [src/hooks/useRagCellForm.ts:18](../../../src/hooks/useRagCellForm.ts#L18) |
| commands | T15 | `createGeneratedDeckAction` | [src/actions/flashcardDecks.ts:36](../../../src/actions/flashcardDecks.ts#L36) |
| lecture | L1 | `PlanFooter / useLectureGeneration` | [src/hooks/useLectureGeneration.ts:10](../../../src/hooks/useLectureGeneration.ts#L10) |
| lecture | L2 | `generateLectureAction` | [src/actions/rag-actions.ts:552](../../../src/actions/rag-actions.ts#L552) |
| lecture | L3 | `getLectureByHash` | [src/server/queries.ts:2305](../../../src/server/queries.ts#L2305) |
| lecture | L4 | `executeToolLocally` | [src/actions/rag-actions.ts:589](../../../src/actions/rag-actions.ts#L589) |
| lecture | L5 | `generateLectureAction` | [src/actions/rag-actions.ts:600](../../../src/actions/rag-actions.ts#L600) |
| lecture | L6 | `generateLectureAction` | [src/actions/rag-actions.ts:620](../../../src/actions/rag-actions.ts#L620) |
| lecture | L7 | `saveLectureInternal` | [src/actions/lectures.ts:26](../../../src/actions/lectures.ts#L26) |
| lecture | L8 | `saveLectureInternal` | [src/actions/lectures.ts:39](../../../src/actions/lectures.ts#L39) |
| lecture | L9 | `generateLectureAction` | [src/actions/rag-actions.ts:652](../../../src/actions/rag-actions.ts#L652) |
| lecture | L10 | `useLectureGeneration` | [src/hooks/useLectureGeneration.ts:17](../../../src/hooks/useLectureGeneration.ts#L17) |
| lecture | L11 | `useLectureGeneration` | [src/hooks/useLectureGeneration.ts:31](../../../src/hooks/useLectureGeneration.ts#L31) |

## Handoffs and observations

- **B1–B4, B15–B16, A2.** [NaukaPage](../../../src/app/panel/nauka/page.tsx#L19) supplies [NaukaHubContent](../../../src/components/NaukaHubContent.tsx#L19) and the [workspace mount context](../../../src/components/NaukaLayout.tsx#L53). The hub input and [ProgramTopicItem](../../../src/components/ProgramTopicItem.tsx#L20) queue a topic. [useNaukaNavigation](../../../src/hooks/useNaukaNavigation.ts#L39) selects workspace and [CellList](../../../src/components/cells/CellList.tsx#L41) inserts a seeded cell at the top. The mind map inserts below itself and adds browser-local origin. Both converge on the matching-ID auto-submit.
- **A1–A3, R2–R3.** The UI and server enforce premium. The rate limit runs before validation and uses a 10/hour user bucket. Redis failure allows the request, and missing Redis selects process memory. The cell sends a nonempty `cellId` for correlation and trace scope. The separate `practiceContext` payload belongs to the practice caller.
- **B5–B6, R4–R5, G1–G8, T3–T5.** Autocomplete lists only the caller’s notes and materials. Turn submission independently resolves exact display names and reads resources with authenticated user scope. Unresolved names can fall through to ordinary retrieval. Failed file downloads return marker text, which counts as attachment text in command routing. The ordinary grounded request forwards text and scoped chunks to the model. Only the command path passes inline PDF parts, so an unextracted PDF by itself can lead to an absence answer in ordinary chat. The expected behavior from [CLAUDE.md](../../../CLAUDE.md) is that an explicit attachment supplies the primary evidence and missing sources prevent unsupported generation.
- **G1–G9.** Default retrieval runs Vertex corpus and [user-scoped library search](../../../src/server/library/retrieve.ts#L134) in parallel. Vertex uses [POST projects/{project}/locations/{location}:retrieveContexts](../../../src/server/vertex-rag/retrieve.ts#L37). The library uses query embeddings and lexical ranking with lexical fallback. The shared retrieval layer applies source gates and rank fusion. Memory influences the prompt through [buildStaticPrefix](../../../src/server/memory/assemble.ts#L35) and [buildMemoryTail](../../../src/server/memory/buildMemoryTail.ts#L8). It does not enter the library/corpus query. The missing-source path emits an absence message, and the generator also checks for empty chunks. This matches the repository grounding rule.
- **R7–R9, G6/G11, M1–M8.** The tutor writes a question trace before routing. An advisory lock serializes sequence allocation per user/run. Retrieval trace writes precede response and answer trace writes run through `after()` when a trace exists. Trace helpers catch write errors. Reconciliation may replay committed study evidence in the self-state path. It replaces the version marker under a transaction and advisory lock. An error after the initial trace can leave a partial trace. Commands return before tutor tracing.
- **A4, B9–B14.** The conversation stores a settled nonempty answer at most once per action timestamp in the mounted cell. The prompt uses [up to six bounded recent messages](../../../src/helpers/toTutorContextMessages.ts#L8). Board content retains 20 messages in the per-account local snapshot. Explicit save sends the full board to PostgreSQL. [SyncCellsButton](../../../src/components/cells/SyncCellsButton.tsx#L9) confirms when dirty. [CellsConflictBanner](../../../src/components/cells/CellsConflictBanner.tsx#L6) can adopt server state or retain edits for a new save.
- **T1–T15.** The command catalog’s source gate runs before forced dispatch. A missing model function call still runs the chosen tool with known arguments. The server applies the normalized count after model args. Prose returns directly. A generated cell result goes through a confirmation model call, so a model exception there can prevent the client from receiving the result. Flashcards then use a separate DB transaction and return their deck ID before browser insertion. A deck can persist before any board snapshot containing the cell. The client dedupes by tool name and content prefix within the mount.
- **L1–L11.** A plan cell audio click runs a second action, whether the plan was generated or already present. The hash lookup is user-scoped. A cache miss may write audio to UploadThing before the quota/accounting transaction commits. DB failure triggers a delete attempt. Audio and script cells still follow the board’s local/explicit-save flow.

## Open questions

- Does the production library contain unextracted PDFs selected in ordinary chat?
- How often do production tutor traces stop before a model result?

## Verification

Scene JSON, edge endpoints, reciprocal connector bindings, and local scene links checked. Visual import remains unverified.

