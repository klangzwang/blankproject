# Workflow index

## Current active workflows

For current Minecraft frontend tasks:
1. Read `.aistudio/AGENTS.md` and `.aistudio/PROJECT_STATUS.md`.
2. Run `analyze_project.md` when the repository structure/current state is unclear or a new workstream begins.
3. Use `implement_minecraft_core.md` for runtime/abstraction work under `src/main/java/net/minecraft/`.
4. Use `implement_frontend.md` for frontend UI/screens/interaction work; despite its legacy filename, it targets the active `net/minecraft/` area, not React.
5. Use `implement_rendering.md` for rendering work.
6. Use `verify_implementation.md` and report actual checks.

## Deferred Java workflows

The Java/WitherUtils workflows remain preserved for a future phase only. Do not run `analyze_witherutils_migration.md`, `create_migration_plan.md`, `execute_migration.md`, `migrate_to_java.md`, `verify_migration.md` or related Java workflows unless the user explicitly resumes the Java area and requests that specific work. A read-only migration assessment also requires an explicit request.

## Historical references

React-specific historical instructions are superseded. Do not restore the former `net/frontend/` split. Source references remain preserved and must be interpreted in light of current status.

## Invocation

Reference a workflow by its repository path, for example: “Follow `.aistudio/workflows/implement_minecraft_core.md` for this task.” Do not assume unsupported slash commands or plugin registration mechanisms.
