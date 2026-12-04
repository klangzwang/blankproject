# Workflow: current project audit (read-only)

1. Read `.aistudio/AGENTS.md` and `.aistudio/PROJECT_STATUS.md` completely.
2. Inspect the current GitHub repository and branch; record the commit if available.
3. Inspect package scripts, TypeScript config, Vite config, dependencies, actual entry points and relevant tests.
4. Map the current files under `src/main/java/net/minecraft/` and identify actual frontend/runtime responsibilities.
5. Verify whether React/TSX is present and used; do not assume the former `net/frontend/` area exists.
6. Treat `src/main/java/geni/` as deferred. Do not inspect deeply or change it unless the user explicitly requests a future Java assessment.
7. Identify existing stubs, duplicate implementations, asset roots and tests relevant to the requested active frontend task.
8. Report confirmed facts separately from assumptions, historical-document facts and gaps.
9. Do not modify files during an audit unless explicitly requested.
