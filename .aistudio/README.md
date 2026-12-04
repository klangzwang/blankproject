# AI Studio workspace — Version 4

This package updates the existing `.aistudio/` knowledge base to reflect the user's current project decisions. It is intended to be extracted at the project root and merged/replaced only after backing up the live folder.

## Current project status

- **ACTIVE:** Minecraft frontend and Minecraft-inspired runtime under `src/main/java/net/minecraft/`, using TypeScript and Three.js.
- **DEFERRED / FUTURE:** WitherUtils Java/NeoForge mod area under `src/main/java/geni/`. Its long-term place is preserved, but no Java porting work is currently planned or authorized.
- The former separate React frontend under `src/main/java/net/frontend/` is superseded and must not be recreated as part of current work.

Read `.aistudio/AGENTS.md` first. It is the binding operating contract. Then use `knowledge/README.md` to navigate the topic pages and `workflows/00_workflow_index.md` to select an applicable workflow.

## What this update changes

- Rewrites the primary agent instructions around the current active/deferred project status.
- Preserves the existing WitherUtils / WitherCore knowledge, examples, inventories, templates, workflows, backups and original source references.
- Marks old React frontend paths and assumptions as superseded rather than silently deleting their history.
- Keeps Java migration analysis and implementation workflows as future references, with an explicit authorization gate.
- Adds a collaboration model for ChatGPT, AI Studio, the user and the GitHub repository.
- Adds a startup/audit prompt and a concise project status page.

## Safe installation

1. Pause AI Studio edits.
2. Back up the current live `.aistudio/` folder outside the project.
3. Extract this ZIP at the repository root. It contains `.aistudio/` as its top-level folder.
4. Compare the extracted folder with the live folder before replacing it.
5. Restore any newer user-created artifacts or task-specific files from the backup that are not in this package. In particular, do not lose newer files under `.aistudio/artifacts/` or `.aistudio/brain/`.
6. Reopen AI Studio and run `.aistudio/AI_STUDIO_INITIALIZATION_PROMPT.md` (or paste its contents into the conversation).
7. Ask for a read-only audit first. Do not begin implementation until the audit is reviewed and a concrete task is assigned.

## Important limitations

This package updates only `.aistudio/` documentation and workflow files. It does not update project source code, does not modify GitHub, and does not change AI Studio's hidden/server-side state or prior chat history. The live repository remains the authority for code. This ZIP cannot include AI Studio artifacts created locally after the uploaded source archive was made.
