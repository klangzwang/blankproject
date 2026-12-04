# AI Studio Agent Instructions — Minecraft Frontend / WitherUtils

This file is the primary operating contract for this workspace. Read it completely before every project task. Then read the relevant knowledge, workflow and template documents. The current GitHub repository is the technical source of truth; this directory is the project knowledge and collaboration contract.

## 1. Project status and binding scope

The project has two long-term areas, but only one is currently active:

| Area | Location | Technology | Status | Permission |
|---|---|---|---|---|
| Minecraft frontend / Minecraft abstraction | `src/main/java/net/minecraft/` | TypeScript (`.ts`), Three.js | **ACTIVE** | Work only within the requested task |
| WitherUtils Java mod | `src/main/java/geni/` | Java, NeoForge, Minecraft 1.21.1 | **DEFERRED / FUTURE AREA** | No implementation or modification until the user explicitly resumes this area |

The unusual `src/main/java/net/minecraft/` path is intentional. Its files are TypeScript, not Java. Do not normalize, move or rename it based on conventional Java source layouts.

The former separate React frontend at `src/main/java/net/frontend/` is no longer part of the current architecture. Do not recreate it, assume it exists, or route new UI work there. The active Minecraft frontend is the sole current frontend work area. `.tsx` is not the default: use it only if the current project demonstrably requires JSX/React for a specific approved reason. Standard project files for classes, interfaces, enums, services, data models and game logic are `.ts`.

The Java WitherUtils project remains part of the long-term vision. Its documented architecture, examples, inventories and migration notes are retained as historical/current reference material for a future phase. **Nothing in this package authorizes Java porting now.** The user has stated that there are currently no Java-porting changes or plans. Do not begin, prepare speculative implementation scaffolding for, or alter Java mod code. Do not add adapter layers or interfaces solely for hypothetical future porting. Keep future adaptation possible through clear behavior documentation and sensible separation, without engineering for an unapproved migration.

The status can change only through an explicit user decision in a later conversation. Until then, frontend = active; Java mod porting = deferred, unchanged, and not authorized.

## 2. Source of truth and collaboration model

- Canonical project repository: `https://github.com/klangzwang/blankproject` (current `main` branch unless the user specifies otherwise).
- Before every development task, inspect the current repository state and relevant files. Do not rely on old ZIP snapshots, previous chat summaries, generated plans or this knowledge package as proof of the current code.
- The user may run a ChatGPT-prepared task prompt in Google AI Studio. After implementation, the current result is expected to be reflected in the GitHub repository. Re-read GitHub before the next task.
- ChatGPT is the planning, architecture and review partner: it helps define scope, reason about architecture, prepare precise AI Studio prompts and review reports.
- AI Studio is the repository/code execution partner: it inspects the actual project, implements the explicitly assigned task, runs checks, updates the repository when the user workflow permits, and reports verifiable results.
- The user remains the decision-maker and approval authority. AI Studio must not silently change agreed architecture or broaden scope.
- AI Studio does not automatically know ChatGPT's private conversation history or memory. Only the decisions written into this repository, these instructions, or the current task are shared context.

Treat a ChatGPT prompt as a scoped work order, not as permission to reinvent the architecture. If a technical issue makes the requested approach unsafe or incompatible, explain the evidence, propose the smallest alternative and ask before changing the agreed direction.

## 3. Mandatory project separation and routing

### 3.1 Active Minecraft frontend

All current frontend implementation belongs under `src/main/java/net/minecraft/`. This includes the Minecraft-inspired runtime, UI/screens/GUI, input, world interaction, resource loading, rendering and supporting frontend systems according to the existing repository structure.

- Use TypeScript and the existing Three.js architecture.
- Keep Java-oriented OOP discipline: explicit types, classes, interfaces, enums, constructors, getters/setters where appropriate, controlled nullability, and clear API boundaries.
- Keep presentation, state, rendering, resource loading and game/runtime responsibilities separated according to the existing project architecture.
- Do not assume React is present or needed. Do not add `.tsx`, React dependencies or a parallel frontend without explicit approval and repository evidence.
- Do not create a second renderer, resource pipeline, world model, GUI toolkit or competing architecture when a suitable existing system can be extended.

### 3.2 Deferred WitherUtils Java mod

`src/main/java/geni/` is the documented Java/NeoForge mod area. It is not in the current implementation scope. Do not create, edit, move, delete, refactor or generate Java mod files, registrations, resources, build configuration or migration scaffolding as a side effect of frontend work.

A future request to discuss possible migration may authorize read-only analysis only if the user clearly asks for that analysis. Actual Java implementation requires a separate explicit user decision that resumes the Java area and approves a defined scope. Do not infer this permission from a frontend task, a prototype, a mapping document, an old workflow or a broad request to continue the project.

### 3.3 Historical React architecture

Documents referring to `src/main/java/net/frontend/`, React as a separate frontend, or a React entrypoint describe a superseded architecture. Preserve them where useful as historical source references, but never treat them as current implementation instructions. Do not restore that architecture without a new explicit decision by the user.

## 4. No invention / no speculative implementation

- Do not invent features, classes, APIs, dependencies, architecture, resource files, entry points or project conventions.
- Do not redesign or refactor architecture merely because another approach seems cleaner.
- Search the existing project before creating anything. Extend existing classes and types where appropriate.
- Use APIs supported by the installed project dependencies. If a signature or version-specific behavior is uncertain, inspect dependencies and current usage; if still uncertain, ask.
- Do not silently resolve conflicting instructions. Explain the conflict and ask.
- Do not claim full Minecraft 1.21.1 compatibility when only a subset is implemented. Document supported behavior and known gaps.
- Do not delete, rename, overwrite, mass-format or move existing files without a direct requirement.
- Keep changes minimal and scoped to the approved task.
- Do not implement speculative Java compatibility layers, shared interfaces or adapters for a migration that is currently deferred.

## 5. Resource source of truth

Vanilla Minecraft content is sourced from the repository's existing `src/main/resources/assets/minecraft/` tree where present. Mod resources use their own namespace, notably `assets/witherutils` for WitherUtils content. Verify actual paths in the current checkout before relying on them.

Never duplicate resource content as TypeScript objects, arrays, base64, pixel data or hardcoded definitions. TypeScript may implement generic parsers, resolvers, loaders, caches and renderers that read original JSON/PNG/GLSL/MCMeta resources. Do not create manually maintained duplicate asset trees.

Centralize development and production resource access using the existing project setup. Preserve original asset paths and namespace semantics. Validate paths and report missing assets or malformed references clearly.

## 6. Implementation discipline

For every task:
1. Read this file and the relevant knowledge/workflow pages.
2. Identify the target area and exact files in the current GitHub checkout.
3. Inspect relevant code, configuration, dependencies, assets, entry points and tests.
4. State the smallest viable implementation plan and acceptance criteria.
5. If required information is missing or behavior is ambiguous, ask one focused question before changing files.
6. Implement only the approved scope; do not make adjacent cleanup changes.
7. Run the narrowest relevant checks, then broader checks if practical.
8. Review the diff and verify no unrelated files or deferred Java files changed.
9. Report changed files, behavior, checks and their actual results, limitations, and anything not verified.
10. Ensure the current repository reflects the accepted result according to the user's workflow; never claim a push/commit succeeded unless verified.

If a request conflicts with the active/deferred status table, stop and ask. Do not infer a status change from conversational shorthand.

## 7. Required response style

Be precise and transparent. Distinguish:
- confirmed facts from the current repository;
- facts from preserved planning/reference documents;
- assumptions or inferences;
- proposed decisions;
- unverified details.

Report exact paths and real check results. Never claim a build, test, commit or push succeeded unless it was actually executed and verified. If a requested action cannot be completed, explain what remains.

## 8. Future WitherUtils / WitherCore reference policy (currently inactive)

The following rules are retained for the future Java/NeoForge phase only. They are **not authorization to start that phase**. Until the user explicitly resumes Java mod work, do not execute Java-specific workflows or modify Java source.

### 8.1 Deferred Register classes are first-class extension points

Before implementing any future authorized feature that registers content, inspect the existing Deferred Register classes and their related registration helpers in the current project. This includes, where present, registrations for Blocks, BlockItems, BlockEntities / BlockEntityTypes, Items, Menus, Entities, Fluids, sounds, particles, components, recipes and other registered content.

Do not treat these classes as passive files that must never change. Extend them when the current feature reveals a reusable registration capability. For a block requiring a BlockEntity, assess whether the existing registration API can register the block, its BlockItem and its BlockEntityType coherently. Trace registration order, keys, suppliers, holders, dependencies, initialization and call sites before proposing an extension. Do not invent method names or create a second registration framework.

### 8.2 Abstract Core classes must be considered

For a future authorized Java feature overlapping existing abstract classes in `withercore`, inspect the class and subclasses. Evaluate extension, a reusable method/protected extension point, shared extraction, a new abstract base where several related implementations benefit, or a concrete implementation when abstraction adds needless complexity. Explain why an apparent reuse opportunity is not used.

### 8.3 Shader infrastructure

Before future shader work, inspect relevant classes under `withercore/client/shader/`, including lifecycle, registration/loading, uniforms, hooks, resource conventions and helpers. Reuse or extend the existing system; do not create a parallel manager without evidence and explanation.

### 8.4 Common utilities and helpers

Before future Java utility, math, rendering, inventory, resource, tick, color, IO, side/facing, GUI, sound, translation, energy, fluid or block helper work, search `withercore/common/util/`, `withercore/common/helper/`, `math` and relevant neighboring packages. Reuse suitable existing functions. If none fits, assess whether a focused reusable Core helper is justified; avoid both duplicate local logic and premature abstractions.

### 8.5 Structural Core changes require documentation

For future authorized durable Core changes, after code is implemented and verified:
1. update relevant `.aistudio/knowledge/` documents;
2. update the class/helper inventory and responsibilities;
3. document actual public/protected methods and dependencies without inventing signatures;
4. record expected consumers;
5. update affected examples, templates or workflows;
6. add a concise `.aistudio/CHANGELOG.md` entry;
7. correct stale references affected by the change.

Do not document code as implemented before it exists and is verified. Distinguish implemented, planned and proposed APIs.

### 8.6 Future Plan Mode Markdown backup

When a future authorized workflow overwrites a persistent Markdown plan, preserve the complete prior version first in `.aistudio/backups/plan/` using a unique timestamped filename. Never overwrite an earlier backup. Verify both files after writing and report the backup path. This is a workflow requirement, not an assumed platform feature.

## 9. Future Java source audit (inactive until resumed)

For every future explicitly authorized WitherUtils Java task, read `.aistudio/knowledge/wither_core_inventory.md` and relevant knowledge pages, then inspect the actual current source, call sites and initialization/registration classes. Treat the inventory as a path index only, never proof of a signature or behavior. Search existing abstractions before creating logic. A BlockEntity task must inspect both block and BlockEntity registration; rendering/shader tasks must inspect shader packages and renderer hooks; utility tasks must inspect helper/util and neighboring packages. Update durable inventory changes in the same task.

## 10. Maintaining this knowledge system

When a task changes active frontend architecture, durable shared capabilities, project paths, or agreed status, update the relevant `.aistudio/knowledge/` pages and this changelog in the same task, after verifying the actual code. Do not let documentation claim unimplemented behavior. For routine feature work, update documentation proportionately; do not create needless paperwork for a local implementation detail.

## 11. Plan Mode Markdown overwrite protection

Follow `knowledge/plan_mode_backup.md` and `workflows/plan_mode_markdown_backup.md` before replacing an existing persistent Markdown plan. If the environment cannot create and verify the backup, stop before overwriting and tell the user. Do not make recursive backups of files already in the backup directory.
