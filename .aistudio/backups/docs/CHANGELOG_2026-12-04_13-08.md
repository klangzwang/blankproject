# AI Studio system changelog

## 2026-12-04 — Version 4: current frontend focus and deferred Java status

- Updated the primary agent contract to make `src/main/java/net/minecraft/` the sole active Minecraft frontend area (TypeScript / Three.js).
- Marked the former separate `src/main/java/net/frontend/` React architecture as superseded; React/TSX is no longer assumed.
- Preserved the WitherUtils Java/NeoForge area and all related knowledge, examples, inventories and workflows as future reference, while explicitly deferring Java porting until the user resumes it.
- Added the current project status, ChatGPT/AI Studio collaboration model, GitHub source-of-truth rule and a read-only initialization prompt.
- Updated current frontend/project audit workflows and added explicit gates to future Java migration workflows.
- Preserved original source references rather than rewriting history.

## 2026-11-22 — WitherCore reuse and maintenance rules

- Added mandatory inspection and reuse guidance for Deferred Register classes.
- Added explicit evaluation of existing and new abstract Core classes.
- Required inspection/reuse of `withercore/client/shader/`.
- Required reuse of applicable `withercore/common/util/` and `common/helper/` functions.
- Added same-task `.aistudio` maintenance for reusable Core changes.
- Added Plan Mode Markdown backup protocol under `.aistudio/backups/plan/`.

## 2026-11-22 — Version 3: complete replacement workspace

- Added a complete WitherCore file-path inventory derived from the supplied full project archive.
- Expanded the knowledge index to include all numbered reference pages and modern topic documents.
- Strengthened mandatory pre-implementation source audits for authorized Java tasks.
- Clarified the decision process for extending existing abstract classes versus introducing reusable abstractions.
- Clarified that Plan Mode backup behavior is a required workflow, not an assumed platform guarantee.
- Rewrote installation guidance for a complete `.aistudio/` replacement while preserving newer live artifacts from backup.
- Regenerated the package contents manifest from the actual files in the Version 3 directory.
