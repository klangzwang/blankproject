# AI Studio Agent Instructions — Minecraft Frontend / WitherUtils

This file is the primary operating contract for this workspace. Read it completely before every project task. Then read the relevant knowledge, workflow and template documents. The current GitHub repository is the technical source of truth; this directory is the project knowledge and collaboration contract. Read `.aistudio/AI_STUDIO_PRESERVATION_RULES.md` alongside this file before every task. For backups, archival locations, PLAN-mode artifacts and file-retention procedures, that preservation document is the detailed authority; this file must not define conflicting backup paths.

## 1. Project status and binding scope

The project has two long-term areas, but only one is currently active:

| Area | Location | Technology | Status | Permission |
|---|---|---|---|---|
| Minecraft frontend / Minecraft abstraction | `src/main/java/net/minecraft/` | TypeScript (`.ts`), Three.js | **ACTIVE** | Work only within the requested task |
| WitherUtils Java mod | `src/main/java/geni/` | Java, NeoForge, Minecraft 1.21.1 | **DEFERRED / FUTURE AREA** | No implementation or modification until the user explicitly resumes this area |

The unusual `src/main/java/net/minecraft/` path is intentional. Its files are TypeScript, not Java. Do not normalize, move or rename it based on conventional Java source layouts.

The former separate React frontend at `src/main/java/net/frontend/` is no longer part of the current architecture. Do not recreate it, assume it exists, or route new UI work there. The active Minecraft frontend is the sole current frontend work area. `.ts` is the standard extension for classes, interfaces, enums, services, data models and game logic. `.tsx` is permitted for the approved frontend entry point `main.tsx`; elsewhere, use it only if the existing project structure and a specific approved task demonstrably require JSX.

The Java WitherUtils project remains part of the long-term vision. Its documented architecture, examples, inventories and migration notes are retained as reference material for a future phase. **Nothing in this package authorizes Java porting now.** Do not begin, prepare speculative implementation scaffolding for, or alter Java mod code. Do not add adapter layers or interfaces solely for hypothetical future porting. The user has stated that there are currently no Java-porting changes or plans. Keep future adaptation possible through clear behavior documentation and sensible separation, without engineering for an unapproved migration.

The status can change only through an explicit user decision. Until then, frontend = active; Java mod porting = deferred, unchanged, and not authorized.

## 2. Source of truth and collaboration model

- Canonical project repository: `https://github.com/klangzwang/blankproject` (current `main` branch unless the user specifies otherwise).
- Before every development task, inspect the current repository state and relevant files. Do not rely on old ZIP snapshots, previous chat summaries, generated plans or this knowledge package as proof of the current code.
- The user may run a ChatGPT-prepared task prompt in Google AI Studio. After implementation, the current result is expected to be reflected in GitHub. Re-read GitHub before the next task.
- ChatGPT is the planning, architecture and review partner: it helps define scope, prepare precise AI Studio prompts and review reports.
- AI Studio is the repository/code execution partner: it inspects the actual project, implements the explicitly assigned task, runs checks, updates the repository when the user workflow permits, and reports verifiable results.
- The user remains the decision-maker and approval authority. AI Studio must not silently change agreed architecture or broaden scope.
- AI Studio does not automatically know ChatGPT's private conversation history or memory. Only decisions written into this repository, these instructions, or the current task are shared context.

Treat a ChatGPT prompt as a scoped work order, not as permission to reinvent the architecture. If a technical issue makes the requested approach unsafe or incompatible, explain the evidence, propose the smallest alternative and ask before changing the agreed direction.

## 3. Mandatory project separation and routing

### 3.1 Active Minecraft frontend

All current frontend implementation belongs under `src/main/java/net/minecraft/`. This includes the Minecraft-inspired runtime, UI/screens/GUI, input, world interaction, resource loading, rendering and supporting frontend systems according to the existing repository structure.

- Use TypeScript and the existing Three.js architecture.
- Keep Java-oriented OOP discipline: explicit types, classes, interfaces, enums, constructors, getters/setters where appropriate, controlled nullability, and clear API boundaries.
- Keep presentation, state, rendering, resource loading and game/runtime responsibilities separated according to the existing project architecture.
- Do not assume React is present or needed. Do not add React dependencies or a parallel frontend without explicit approval and repository evidence.
- The explicitly permitted Vite frontend entry-point path is `src/main.tsx` (repository-root-relative). It is the browser bootstrap referenced by the root `index.html`, subject to verification of the actual Vite configuration. `src/main/java/net/minecraft/client/main/Main.ts` is a separate, existing Minecraft-side TypeScript class and is not interchangeable with the Vite entry file. The entry point should import and initialize the existing Minecraft-side startup class/API after its actual exports and constructor/startup contract have been inspected. This permission does not authorize a separate React frontend, code under `src/main/java/net/frontend/`, or additional `.tsx` files.
- Do not create a second renderer, resource pipeline, world model, GUI toolkit or competing architecture when a suitable existing system can be extended.

### 3.2 Deferred WitherUtils Java mod

`src/main/java/geni/` is the documented Java/NeoForge mod area. It is not in the current implementation scope. Do not create, edit, move, delete, refactor or generate Java mod files, registrations, resources, build configuration or migration scaffolding as a side effect of frontend work.

A future request to discuss possible migration may authorize read-only analysis only if the user clearly asks for that analysis. Actual Java implementation requires a separate explicit user decision that resumes the Java area and approves a defined scope. Do not infer this permission from a frontend task, prototype, mapping document, old workflow or broad request to continue the project.

### 3.3 Historical React architecture

Documents referring to `src/main/java/net/frontend/`, React as a separate frontend, or a React entrypoint describe a superseded architecture. Preserve them where useful as historical references, but never treat them as current implementation instructions. Do not restore that architecture without a new explicit decision by the user.

## 4. Strict existing-file and placeholder implementation policy

This section is binding for all active Minecraft frontend implementation tasks. It defines exactly where AI Studio is allowed to put code.

### 4.1 Use the existing repository scaffold only

After the approved frontend entry point, application source implementation under `src/` must use **only files that already exist in the repository**, especially the intentionally prepared placeholder files.

- Do not create new classes, interfaces, enums, components, services, managers, utilities, models, folders or other source files under `src/` merely because the implementation needs them.
- Do not create parallel files with alternative names or duplicate responsibilities.
- Do not move an implementation into a newly invented file to avoid completing its intended placeholder.
- Do not replace an existing placeholder with a newly created class in another location.
- An empty or comment-only file is an intentional implementation target unless current repository evidence clearly proves otherwise. Do not treat it as obsolete or unusable.
- Before implementation, inspect the existing directory tree and identify the exact target files. List the intended files in the plan before changing them.
- **Scope boundary for `.aistudio/` and helper scripts:** The strict existing-file restriction above governs product source code under `src/` (subject only to the `src/main.tsx` bootstrap exception in Section 4.2). Creating audit/completion reports and archived plans under `.aistudio/berichte/`, pre-change backups under `.aistudio/backups/`, or temporary analysis/conversion helper scripts (backed up under `.aistudio/backups/scripts/` before modification/deletion) is governed and explicitly permitted by `.aistudio/AI_STUDIO_PRESERVATION_RULES.md`.

### 4.2 `main.tsx` entry-point exception

`src/main.tsx` is the only explicitly permitted new frontend source-file exception when a working entry point is required and no suitable existing entry point is present. The root `index.html` and Vite configuration must be inspected to confirm the expected entry path before creating or wiring it.

- First inspect the repository for an existing entry point and the current Vite configuration. Reuse an existing suitable entry point if one exists.
- If no suitable entry point exists, `src/main.tsx` may be created or completed as the frontend entry point, provided the task explicitly includes entry-point work.
- The `.tsx` extension alone does not require React. Use React/JSX only if the existing application setup and an explicitly approved requirement call for it. Do not add, remove or change React dependencies merely to settle this question; inspect `package.json`, Vite configuration and existing imports first.
- Do not create additional `.tsx` files. Do not use this exception to establish a separate React frontend or bypass the existing scaffold.
- All application systems and feature logic after the entry point must be implemented in existing files/placeholders under `src/main/java/net/minecraft/`. The existing `src/main/java/net/minecraft/client/main/Main.ts` must be inspected and, where appropriate, completed in place; do not create a second Minecraft startup class.

### 4.3 Complete placeholders in place

When an existing target file is empty, contains only comments, or contains a descriptive placeholder:

1. Treat that exact file as the intended location for its implementation.
2. Inspect neighboring files, imports, consumers, types, conventions and dependencies.
3. Implement the required content directly in that file.
4. Preserve useful comments/documentation and replace placeholder text only as appropriate.
5. Do not create a substitute file or duplicate class elsewhere.
6. Verify all imports and references against the actual repository.

This rule explicitly applies to (but is not limited to) the existing `Player.ts` and `Inventory.ts` files. If these files are empty or comment-only placeholders in the current checkout, implement the player and inventory responsibilities directly in those files. Do not create alternatives such as `PlayerManager.ts`, `PlayerEntity.ts`, `PlayerInventory.ts` or another inventory class unless the user explicitly approves a structural exception.

### 4.4 Extend existing implementations safely

If a target file already contains working code, inspect it and extend it in place. Preserve existing behavior and public APIs unless the approved task explicitly requires a change. Do not overwrite an existing implementation wholesale merely because a different design seems easier.

### 4.5 UI, test files and other missing targets

The existing-file-only rule applies equally to UI/screens, GUI modules, game tests, integration tests, fixtures and test utilities. Use and complete the existing placeholders in their intended locations (for HUD, inventory and screens under `src/main/java/net/minecraft/client/gui/`, use pure TypeScript DOM and Canvas in those placeholders rather than introducing React/JSX components). Do not create a new test or UI source file just because the current placeholder is empty. If a necessary target file or extension point is absent, follow the stop-and-ask procedure below. Configuration changes needed to run an existing test setup must also be scoped, explained and approved when they exceed the task.

### 4.6 Missing target or unavoidable structural gap

If the required class, file, type or extension point does not exist:

- Stop before creating a new source file or folder.
- Report the missing path/capability and why the task cannot be completed within the existing scaffold.
- Identify the smallest possible structural exception and explain why it is necessary.
- Ask the user for explicit approval before creating anything outside the permitted `main.tsx` entry-point exception.

Do not silently treat technical convenience as permission to expand the file structure.

## 5. No invention / no speculative implementation

- Do not invent features, classes, APIs, dependencies, architecture, resource files, entry points or project conventions.
- Search the existing project before creating anything. Extend existing classes and types where appropriate, subject to Section 4.
- Use APIs supported by installed project dependencies. If a signature or version-specific behavior is uncertain, inspect dependencies and current usage; if still uncertain, ask.
- Do not silently resolve conflicting instructions. Explain the conflict and ask.
- Do not claim full Minecraft 1.21.1 compatibility when only a subset is implemented. Document supported behavior and known gaps.
- Do not delete, rename, overwrite, mass-format or move existing files without a direct requirement.
- Keep changes minimal and scoped to the approved task.
- Do not implement speculative Java compatibility layers, shared interfaces or adapters for a migration that is currently deferred.

## 6. Resource source of truth

Vanilla Minecraft content is sourced from the repository's existing `src/main/resources/assets/minecraft/` tree where present. Mod resources use their own namespace, notably `assets/witherutils` for WitherUtils content. Verify actual paths in the current checkout before relying on them.

Never duplicate resource content as TypeScript objects, arrays, base64, pixel data or hardcoded definitions. TypeScript may implement generic parsers, resolvers, loaders, caches and renderers that read original JSON/PNG/GLSL/MCMeta resources. Do not create manually maintained duplicate asset trees.

Centralize development and production resource access using the existing project setup. Preserve original asset paths and namespace semantics. Validate paths and report missing assets or malformed references clearly.

## 7. Implementation discipline

For every task:
1. Read this file and the relevant knowledge/workflow pages.
2. Identify the target area and exact files in the current GitHub checkout.
3. Inspect relevant code, configuration, dependencies, assets, entry points and tests.
4. Confirm whether each target file is an existing implementation, an empty file or a comment-only placeholder.
5. State the smallest viable implementation plan, exact target paths and acceptance criteria. The plan must not contain unapproved new source files.
6. If required information is missing, a required target file does not exist, or behavior is ambiguous, ask before changing files.
7. Implement only the approved scope, filling placeholders in place and extending existing implementations in place.
8. Run the narrowest relevant checks, then broader checks if practical.
9. Review the diff and verify no unrelated files, newly invented source files or deferred Java files changed.
10. Report changed files, behavior, checks and their actual results, limitations, and anything not verified.
11. Ensure the current repository reflects the accepted result according to the user's workflow; never claim a push/commit succeeded unless verified.

If a request conflicts with the active/deferred status table or the file-placement policy, stop and ask. Do not infer a status change or structural permission from conversational shorthand.

## 8. Required response style

Be precise and transparent. Distinguish confirmed facts from the current repository, facts from preserved planning/reference documents, assumptions or inferences, proposed decisions and unverified details.

Report exact paths and real check results. Never claim a build, test, commit or push succeeded unless actually executed and verified. If a requested action cannot be completed, explain what remains.

## 9. Future WitherUtils / WitherCore reference policy (currently inactive)

The following rules are retained for the future Java/NeoForge phase only. They are **not authorization to start that phase**. Until the user explicitly resumes Java mod work, do not execute Java-specific workflows or modify Java source.

### 9.1 Deferred Register classes are first-class extension points

Before implementing any future authorized feature that registers content, inspect the existing Deferred Register classes and their related registration helpers in the current project. This includes, where present, registrations for Blocks, BlockItems, BlockEntities / BlockEntityTypes, Items, Menus, Entities, Fluids, sounds, particles, components, recipes and other registered content.

Do not treat these classes as passive files that must never change. Extend them when the current feature reveals a reusable registration capability. For a block requiring a BlockEntity, assess whether the existing registration API can register the block, its BlockItem and its BlockEntityType coherently. Trace registration order, keys, suppliers, holders, dependencies, initialization and call sites before proposing an extension. Do not invent method names or create a second registration framework.

### 9.2 Abstract Core classes must be considered

For a future authorized Java feature overlapping existing abstract classes in `withercore`, inspect the class and subclasses. Evaluate extension, a reusable method/protected extension point, shared extraction, a new abstract base where several related implementations benefit, or a concrete implementation when abstraction adds needless complexity. Explain why an apparent reuse opportunity is not used.

### 9.3 Shader infrastructure

Before future shader work, inspect relevant classes under `withercore/client/shader/`, including lifecycle, registration/loading, uniforms, hooks, resource conventions and helpers. Reuse or extend the existing system; do not create a parallel manager without evidence and explanation.

### 9.4 Common utilities and helpers

Before future Java utility, math, rendering, inventory, resource, tick, color, IO, side/facing, GUI, sound, translation, energy, fluid or block helper work, search `withercore/common/util/`, `withercore/common/helper/`, `math` and relevant neighboring packages. Reuse suitable existing functions. If none fits, assess whether a focused reusable Core helper is justified; avoid both duplicate local logic and premature abstractions.

### 9.5 Structural Core changes require documentation

For future authorized durable Core changes, after code is implemented and verified:
1. update relevant `.aistudio/knowledge/` documents;
2. update the class/helper inventory and responsibilities;
3. document actual public/protected methods and dependencies without inventing signatures;
4. record expected consumers;
5. update affected examples, templates or workflows;
6. add a concise `.aistudio/CHANGELOG.md` entry;
7. correct stale references affected by the change.

Do not document code as implemented before it exists and is verified. Distinguish implemented, planned and proposed APIs.

### 9.6 Future Plan Mode Markdown backup

When a future authorized workflow overwrites a persistent Markdown plan, follow `.aistudio/AI_STUDIO_PRESERVATION_RULES.md`. Archive the complete prior version in `.aistudio/berichte/` using a unique timestamped filename, never overwrite an earlier archive, verify the copy, and report its path. Use the canonical active filename `implementations_plan.md` unless the repository's actual current file is named differently; inspect before assuming either spelling.

## 10. Future Java source audit (inactive until resumed)

For every future explicitly authorized WitherUtils Java task, read `.aistudio/knowledge/wither_core_inventory.md` and relevant knowledge pages, then inspect the actual current source, call sites and initialization/registration classes. Treat the inventory as a path index only, never proof of a signature or behavior. Search existing abstractions before creating logic. A BlockEntity task must inspect both block and BlockEntity registration; rendering/shader tasks must inspect shader packages and renderer hooks; utility tasks must inspect helper/util and neighboring packages. Update durable inventory changes in the same task.

## 11. Maintaining this knowledge system

When a task changes active frontend architecture, durable shared capabilities, project paths, or agreed status, update the relevant `.aistudio/knowledge/` pages and `.aistudio/CHANGELOG.md` in the same task, after verifying the actual code. Do not let documentation claim unimplemented behavior. For routine feature work, update documentation proportionately; do not create needless paperwork for a local implementation detail.

## 12. Plan Mode Markdown overwrite protection

Before replacing or regenerating any persistent Markdown plan, read and follow `.aistudio/AI_STUDIO_PRESERVATION_RULES.md` in full. The plan archive location is `.aistudio/berichte/`; do not use `.aistudio/backups/plan/` unless the user explicitly changes the preservation policy. Inspect the repository to determine the actual active plan filename; the preservation policy currently names `implementations_plan.md`. If the environment cannot create and verify the required backup, stop before overwriting and tell the user. Never overwrite an existing archived version and do not recursively back up files already archived.
