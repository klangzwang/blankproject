# Historical note: former separate React frontend (superseded)

This document is retained because the original planning material and project history refer to a React frontend. Its former implementation path was `src/main/java/net/frontend/`, consuming a Minecraft abstraction under `src/main/java/net/minecraft/`.

**This is no longer the current architecture.** The user has since designated `src/main/java/net/minecraft/` as the sole active Minecraft frontend area. Do not create or restore `src/main/java/net/frontend/`, do not assume React is required, and do not add React/TSX dependencies as part of ordinary frontend work.

Current conventions:
- TypeScript `.ts` is the default for classes, interfaces, enums, services, models and game logic.
- `.tsx` is only appropriate if the actual current repository demonstrably uses JSX/React for an explicitly approved requirement.
- Three.js remains the rendering technology in the active Minecraft frontend.
- Keep presentation, runtime logic, resource loading and rendering responsibilities clear within the existing `net/minecraft/` architecture.

The original React integration discussion remains in `source_references/IMPLEMENTATION-PLAN.original.md` as historical source material. For current tasks, follow `.aistudio/AGENTS.md`, `.aistudio/PROJECT_STATUS.md` and `knowledge/project_architecture.md`.
