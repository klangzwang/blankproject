# AI Studio workspace — Version 3

This directory is a self-contained replacement `.aistudio` workspace for the project snapshot supplied by the user.

## Installation: replace the existing `.aistudio` directory

1. Close or pause active AI Studio editing for this project.
2. Make a separate backup of the **current live** `.aistudio` directory. This is important because AI Studio may have created artifacts after the uploaded project snapshot.
3. Extract this package at the project root. The ZIP contains a top-level `.aistudio/` directory.
4. Replace the old `.aistudio/` directory with the extracted `.aistudio/` directory.
5. If your live `.aistudio/` contains newer user-created files or task artifacts not present in this package, copy those specific files from your backup into the new directory before continuing.
6. Reopen the project and run the Version 3 initialization prompt supplied with this package or in the chat.

## What is preserved and improved

- The supplied Version 2 knowledge, workflows, templates, examples and original source references are retained.
- The knowledge index links both the modern topic pages and the original numbered reference pages.
- `knowledge/wither_core_inventory.md` lists exact WitherCore Java file paths found in the supplied full project archive. It is a navigation inventory, not a method/API specification.
- `AGENTS.md` requires source audits before Java feature work and same-task documentation updates for durable Core changes.
- Deferred Register, abstract Core class, shader, helper and utility reuse rules remain mandatory.
- Plan Mode Markdown backup requirements are explicit and operationally documented.
- `PACKAGE_CONTENTS.md` is generated from the actual files in this Version 3 directory.

## Important data-preservation note

This archive includes the `.aistudio/` contents from the uploaded `blankproject.zip`, including its `artifacts/brain/` placeholder. It cannot contain AI Studio artifacts created locally after that archive was made. Back up the current live folder before replacing it and selectively restore newer artifacts.

## Boundaries

The project areas remain separate:
- Minecraft clone: `src/main/java/net/minecraft/` — TypeScript / Three.js.
- React frontend: `src/main/java/net/frontend/` — React / TypeScript.
- WitherUtils release mod: `src/main/java/geni/` — Java / NeoForge, only on explicit user request.

Do not replace or modify the project source tree with this package. It contains only `.aistudio/`.
