# Mapa myśli on /panel/nauka

Inspected revision `8729141c21b18cde7eeed1789614ca1ffcfcc59f` with a dirty working tree. Source anchors reflect the working tree. Scope starts at the Nauka workspace and follows its dedicated Mapa Myśli cell. Dashed arrows mark asynchronous handoffs. Green arrows mark direct service returns.

## Diagram map

- [Overview](./overview.excalidraw)
- [Generate a map](./generation.excalidraw)
- [Explore, edit and export](./canvas.excalidraw)
- [Explain a node](./explanation.excalidraw)
- [Load, save and sync](./board.excalidraw)

## Source index

| ID | Symbol | Source |
| --- | --- | --- |
| B1 | `NaukaCellsSection` | [src/components/NaukaCellsSection.tsx:7](../../../src/components/NaukaCellsSection.tsx#L7) |
| B2 | `getUserCellsList` | [src/server/queries.ts:1675](../../../src/server/queries.ts#L1675) |
| B3 | `CellList / activateCellsAccount` | [src/components/cells/CellList.tsx:31](../../../src/components/cells/CellList.tsx#L31) |
| B4 | `AddCell` | [src/components/cells/AddCell.tsx:21](../../../src/components/cells/AddCell.tsx#L21) |
| B5 | `MindMapCell` | [src/components/cells/MindMapCell.tsx:15](../../../src/components/cells/MindMapCell.tsx#L15) |
| B6 | `CellContent` | [src/components/cells/CellContent.tsx:15](../../../src/components/cells/CellContent.tsx#L15) |
| C1 | `MindMapView` | [src/components/mindmap/MindMapView.tsx:126](../../../src/components/mindmap/MindMapView.tsx#L126) |
| C2 | `onNodeClick` | [src/hooks/useMindMapCanvas.ts:47](../../../src/hooks/useMindMapCanvas.ts#L47) |
| C3 | `handleExpandAll / handleCollapseAll` | [src/hooks/useMindMapCanvas.ts:63](../../../src/hooks/useMindMapCanvas.ts#L63) |
| C4 | `handleMastery` | [src/hooks/useMindMapCanvas.ts:77](../../../src/hooks/useMindMapCanvas.ts#L77) |
| C5 | `handleRootChange` | [src/components/cells/MindMapCell.tsx:21](../../../src/components/cells/MindMapCell.tsx#L21) |
| C6 | `useCellsStore.updateCell` | [src/store/useCellsStore.ts:149](../../../src/store/useCellsStore.ts#L149) |
| C7 | `buildFlowGraph / useMindMapFocus` | [src/hooks/useMindMapCanvas.ts:27](../../../src/hooks/useMindMapCanvas.ts#L27) |
| C8 | `exportMindMapPng` | [src/lib/mindmap/exportPng.ts:13](../../../src/lib/mindmap/exportPng.ts#L13) |
| C9 | `NodeExplanationPanel` | [src/components/mindmap/MindMapView.tsx:113](../../../src/components/mindmap/MindMapView.tsx#L113) |
| E1 | `askRagQuestion` | [src/actions/rag-actions.ts:144](../../../src/actions/rag-actions.ts#L144) |
| E2 | `handleExplain` | [src/components/cells/MindMapCell.tsx:30](../../../src/components/cells/MindMapCell.tsx#L30) |
| E3 | `useRagAutoSubmit / useRagCellForm` | [src/hooks/useRagAutoSubmit.ts:14](../../../src/hooks/useRagAutoSubmit.ts#L14) |
| E4 | `classifyTutorIntent / resolveTutorRoute` | [src/actions/rag-actions.ts:376](../../../src/actions/rag-actions.ts#L376) |
| E5 | `retrieveContext` | [src/actions/rag-actions.ts:471](../../../src/actions/rag-actions.ts#L471) |
| E6 | `readCorpus / readPersonal` | [src/server/retrieval/context.ts:49](../../../src/server/retrieval/context.ts#L49) |
| E7 | `generateGroundedAnswer` | [src/server/vertex-rag/generate.ts:69](../../../src/server/vertex-rag/generate.ts#L69) |
| E8 | `ai.models.generateContent` | [src/server/vertex-rag/generate.ts:82](../../../src/server/vertex-rag/generate.ts#L82) |
| E9 | `askRagQuestion` | [src/actions/rag-actions.ts:503](../../../src/actions/rag-actions.ts#L503) |
| E10 | `useAttachExplanationToMindMap` | [src/hooks/useAttachExplanationToMindMap.ts:18](../../../src/hooks/useAttachExplanationToMindMap.ts#L18) |
| E11 | `useRagCellForm` | [src/hooks/useRagCellForm.ts:18](../../../src/hooks/useRagCellForm.ts#L18) |
| E12 | `recordTutorModelTrace` | [src/actions/rag-actions.ts:528](../../../src/actions/rag-actions.ts#L528) |
| G1 | `generateMindMapAction` | [src/actions/mindmap.ts:23](../../../src/actions/mindmap.ts#L23) |
| G2 | `MindMapGenerateForm` | [src/components/cells/MindMapGenerateForm.tsx:14](../../../src/components/cells/MindMapGenerateForm.tsx#L14) |
| G3 | `generateTree / retrieveContext` | [src/lib/mindmap/generateTree.ts:11](../../../src/lib/mindmap/generateTree.ts#L11) |
| G4 | `retrieveContexts` | [src/server/vertex-rag/retrieve.ts:18](../../../src/server/vertex-rag/retrieve.ts#L18) |
| G5 | `readCorpus / generateTree` | [src/server/retrieval/readCorpus.ts:7](../../../src/server/retrieval/readCorpus.ts#L7) |
| G6 | `generateMindMapFromContext` | [src/helpers/generateMindMapFromContext.ts:7](../../../src/helpers/generateMindMapFromContext.ts#L7) |
| G7 | `createMindMapModelGenerator` | [src/helpers/createMindMapModelGenerator.ts:7](../../../src/helpers/createMindMapModelGenerator.ts#L7) |
| G8 | `generateMindMapAction` | [src/actions/mindmap.ts:58](../../../src/actions/mindmap.ts#L58) |
| G9 | `MindMapGenerateForm` | [src/components/cells/MindMapGenerateForm.tsx:20](../../../src/components/cells/MindMapGenerateForm.tsx#L20) |
| G10 | `FieldError / useToastMessage` | [src/components/cells/MindMapGenerateForm.tsx:15](../../../src/components/cells/MindMapGenerateForm.tsx#L15) |
| S1 | `SaveCellsButton` | [src/components/cells/SaveCellsButton.tsx:64](../../../src/components/cells/SaveCellsButton.tsx#L64) |
| S2 | `saveCellsAction` | [src/actions/cells.ts:11](../../../src/actions/cells.ts#L11) |
| S3 | `saveUserCellsList` | [src/server/queries.ts:1681](../../../src/server/queries.ts#L1681) |
| S4 | `readUserCellsList` | [src/server/queries.ts:1715](../../../src/server/queries.ts#L1715) |
| S5 | `SaveCellsButton` | [src/components/cells/SaveCellsButton.tsx:25](../../../src/components/cells/SaveCellsButton.tsx#L25) |
| S6 | `CellsConflictBanner` | [src/components/cells/CellsConflictBanner.tsx:6](../../../src/components/cells/CellsConflictBanner.tsx#L6) |
| S7 | `SyncCellsButton` | [src/components/cells/SyncCellsButton.tsx:9](../../../src/components/cells/SyncCellsButton.tsx#L9) |
| S8 | `syncCellsAction` | [src/actions/cells.ts:88](../../../src/actions/cells.ts#L88) |
| S9 | `getUserCellsList` | [src/server/queries.ts:1675](../../../src/server/queries.ts#L1675) |
| S10 | `syncFromServer` | [src/components/cells/SyncCellsButton.tsx:14](../../../src/components/cells/SyncCellsButton.tsx#L14) |

## Handoffs and observations

- B1–B6. [NaukaPage](../../../src/app/panel/nauka/page.tsx#L19) renders [NaukaHubContent](../../../src/components/NaukaHubContent.tsx#L19), which supplies the workspace. [NaukaLayout](../../../src/components/NaukaLayout.tsx#L53) enables mounting after the workspace opens. The [store insertion](../../../src/store/useCellsStore.ts#L182) uses the clicked slot. [MindMapCell](../../../src/components/cells/MindMapCell.tsx#L62) falls back to the topic form when there is no readable tree. The add button enforces premium locally and G1 repeats the gate on the server, consistent with the server authorization rule.
- G1–G8. [GenerateMindMapSchema](../../../src/server/schema.ts#L1203) accepts an optional `subjectId`. The form sends `topic` and the action forwards only the parsed topic to generation. This matches the subject-only search requirement in [CLAUDE.md](../../../CLAUDE.md). [retrieveContexts](../../../src/server/vertex-rag/retrieve.ts#L37) calls `POST projects/{project}/locations/{location}:retrieveContexts` via the Vertex client. G3 forwards a limit of 20 to the shared orchestration, which requests 12 from the corpus. G6 validates with [parseMindMapGeneration](../../../src/helpers/parseMindMapGeneration.ts#L9). Failed validation retries with bounded feedback. A model request error exits through G1. Explicit `no_source` returns an error without map content. 
- G2/G10. The form uses the shared action-state error pattern. The raw topic input and pending modal mounted inside the cell form depart from the shared-input and page-level modal conventions in [CLAUDE.md](../../../CLAUDE.md). Visual impact remains unverified.
- C5/C6, G9, E10 and S1–S10. All map writes update serialized `cell.content` in the board store. [Zustand persistence](../../../src/store/useCellsStore.ts#L218) retains local board state and [activateCellsAccount](../../../src/helpers/activateCellsAccount.ts#L3) hydrates per account. PostgreSQL stores the complete board in [userCellsList](../../../src/server/db/schema.ts#L670). Save uses a conditional insert or update and reads on a miss. Identical snapshots count as saved and newer local edits stay dirty. Generate and save actions contain no explicit path revalidation.
- E2/E3/E10. The assistant cell carries browser-local `origin: { mapCellId, nodeId }`. Auto-submit sends `question`, `searchTopic`, `cellId`, `commandsEnabled` and `recentMessages` via [useRagCellForm](../../../src/hooks/useRagCellForm.ts#L28). The explanation attaches on any nonempty `SUCCESS` answer. Consequently, tutor clarification, self-state or no-source text can become the stored node explanation if returned on this path. Node writeback also runs on later successful submissions in the same assistant cell while origin is retained. The expected source-grounding rule applies to subject explanations. No runtime routing frequency was measured.
- E4–E12. The tutor route may classify intent before retrieval. On self-state it reads and may reconcile scoped memory. The normal RAG path uses curriculum plus personal sources scoped to the authenticated user and returns a single FormState. If the parser detects an explicit resource, it uses the scoped attachment branch. Retrieval traces run before return when a trace exists. Model traces use the post-response callback.
- G1, E1, S2 and S8 are Next.js Server Actions invoked by their client callers. These flows expose no separate app API handler.

## Open questions

- How often does live tutor routing attach clarification or no-source text to nodes?
- Does the pending modal position correctly in the real workspace?

## Verification

Source trace and scene JSON verification. Excalidraw visual import remains unverified.

