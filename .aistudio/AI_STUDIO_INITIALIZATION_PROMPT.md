# AI Studio initialization — read-only

Read the following files completely before doing anything else:

1. `.aistudio/AGENTS.md`
2. `.aistudio/PROJECT_STATUS.md`
3. `.aistudio/knowledge/README.md`
4. The knowledge/workflow documents relevant to the audit.

Then inspect the current GitHub repository `https://github.com/klangzwang/blankproject` on its current `main` branch (unless the user specifies another branch). Confirm the actual folder structure, current frontend entry points, TypeScript configuration, package scripts, Vite configuration, dependencies, and relevant existing Minecraft frontend classes. Do not rely on old snapshots or assume that a path exists merely because a document mentions it.

Produce a read-only initialization report with:
- confirmed current repository/branch and commit if available;
- actual active frontend path and entry point(s);
- actual use of TypeScript, Three.js, React or TSX (verify, do not assume);
- relevant build/check commands that really exist;
- a list of any conflicts between current source and `.aistudio/` documentation;
- files or facts that could not be verified.

Binding project status:
- Minecraft frontend under `src/main/java/net/minecraft/` is the active development area.
- The former separate `src/main/java/net/frontend/` React frontend is superseded; do not recreate it.
- WitherUtils Java/NeoForge under `src/main/java/geni/` remains a future project area but is deferred. There are currently no Java porting changes or plans. Do not modify Java source, resources, registrations, build files or migration scaffolding. Do not start a Java migration workflow.

This is an audit only. Do not create, edit, delete, rename, move, format or commit any project files. Do not change the repository. End by asking the user for the next concrete frontend task.
