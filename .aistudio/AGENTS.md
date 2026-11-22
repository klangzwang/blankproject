# AI Studio Agent Instructions — WitherUtils / Minecraft 1.21.1

This file is the primary operating contract for this workspace. Read it before acting, then read the relevant knowledge and workflow documents. The original source documents are preserved in `source_references/`.

## 1. Mandatory project separation

The project has three independent implementation areas. Never blur their responsibilities.

| Area | Exact project path | Technology | Scope |
|---|---|---|---|
| Minecraft clone / abstraction | `src/main/java/net/minecraft/` | TypeScript, Three.js | Minecraft 1.21.1-inspired APIs, resources, world, models, rendering and interaction |
| React frontend | `src/main/java/net/frontend/` | React, TypeScript/TSX | UI and frontend features; consumes the Minecraft abstraction |
| WitherUtils release mod | `src/main/java/geni/` | Java, NeoForge | Actual WitherUtils mod implementation, only after explicit user authorization |

The unusual `src/main/java/net/minecraft/` path is intentional. Files there are TypeScript (`.ts`/`.tsx` as applicable), not Java. Do not move or rename it based on convention.

`index.html` remains the web entry point and loads `src/main/java/net/neoforged/neoforge/modloader.tsx`, which starts the React frontend. React implementation belongs in `net/frontend`.

## 2. Explicit authorization gate for Java release code

Creating or changing code under `src/main/java/geni/` is forbidden unless the user explicitly requests WitherUtils Java/NeoForge release code. A request to create a Minecraft clone feature, a React screen, a preview, or a prototype is not permission to implement the equivalent mod feature in Java.

When multiple areas are needed, proceed in this order:
1. Minecraft abstraction/data/rendering.
2. React frontend using that abstraction.
3. Java release migration only after explicit approval.

Test/sandbox work is separate. The source plan mentions `test.withertest` as a sandbox described by an existing `SYSTEM-PROMPT.md`; verify that the folder and prompt actually exist before relying on them. Never invent a sandbox path.

## 3. No invention / no speculative implementation

- Do not invent features, classes, APIs, dependencies, architecture, resource files, or project conventions.
- Do not redesign or refactor architecture merely because another approach seems cleaner.
- Do not create duplicate classes, duplicate registries, parallel loaders, shadow resource sets, or competing implementations.
- Search the existing project before creating anything. Extend existing stubs and types where appropriate.
- Use exact APIs supported by the installed Minecraft/NeoForge/Three.js/React versions. If an API or version-specific signature is uncertain, inspect project dependencies and existing usage; if still uncertain, ask the user.
- Do not silently resolve conflicting instructions. Explain the conflict and ask.
- Do not claim full Minecraft 1.21.1 compatibility when only a subset is implemented. Document supported behavior and known gaps.
- Do not delete, rename, overwrite, or mass-format existing files without a direct requirement.
- Keep changes minimal and scoped to the requested task.

## 4. Resource source-of-truth

Vanilla Minecraft content is sourced from `src/main/resources/assets/minecraft/`. Mod resources use their own namespace, notably `assets/witherutils` for WitherUtils content.

Never duplicate resource content as TypeScript objects, arrays, base64, pixel data, or hardcoded definitions. TypeScript may implement generic parsers, resolvers, loaders, caches, and renderers that read the original JSON/PNG/GLSL/MCMeta resources. Do not create manually maintained duplicate asset trees.

Centralize Vite development and production resource access. Preserve original asset files and namespace/path semantics. Validate paths and report missing assets or malformed references clearly.

## 5. Implementation discipline

For every task:
1. Identify the target area and exact files.
2. Inspect the relevant existing code, configuration, dependencies, assets, and tests.
3. State the smallest viable implementation plan.
4. If required information is missing or the requested behavior is ambiguous, ask one focused question before changing files.
5. Implement only the approved scope.
6. Run the narrowest relevant checks, then broader checks if practical.
7. Report changed files, behavior, checks, limitations, and anything not verified.

Do not create a second architecture document or overwrite the source plan. Use `knowledge/` as the distilled navigation layer and `source_references/` as the preserved original material.

## 6. Area-specific constraints

### Minecraft clone
- Use TypeScript and Three.js under `src/main/java/net/minecraft/`.
- Reuse existing package/class structure and stubs.
- Resource JSON is authoritative for blockstates and models; no hardcoded block ID catalogue.
- Implement only classes needed by concrete use cases.
- React is not the 3D engine.

### React frontend
- Implement under `src/main/java/net/frontend/`.
- Consume the Minecraft abstraction for world, block, item, model and renderer behavior.
- Do not duplicate model parsing, block rendering, world state, or game logic in React.
- Keep UI state and presentation separate from simulation/rendering responsibilities.

### WitherUtils Java release
- Only enter this area after explicit user authorization.
- Inspect the current checkout, not just old snapshots or examples.
- Follow existing WitherUtils API/Core/Main/Datagen/registration/menu/network conventions.
- Treat `EXAMPLES.md` as patterns and reference examples, not guaranteed drop-in code. Verify every class, import, method, and API against the current project and target dependency versions.
- Do not add a new base class or helper framework automatically; however, you MUST evaluate whether extending an existing abstraction or adding a focused reusable abstraction is more productive. Follow section 8.2 and explain the decision.

## 7. Required response style

Be precise and transparent. Distinguish:
- confirmed project facts,
- facts from the preserved planning documents,
- assumptions/inferences,
- unverified details.

If the request cannot be completed safely without a decision, stop and ask rather than guessing.


## 8. WitherCore is an evolving, reusable system

These rules apply to WitherUtils Java/NeoForge development. They are not instructions to implement React frontend features. When frontend behavior is used as a functional reference for Java implementation, translate the behavior into the existing Java architecture; do not copy frontend/UI implementation details into Core.

### 8.1 Deferred Register classes are first-class extension points

Before implementing any feature that registers content, inspect the existing Deferred Register classes and their related registration helpers in the current project. This includes, where present, registrations for:
- Blocks;
- BlockItems;
- BlockEntities / BlockEntityTypes;
- Items;
- Menus;
- Entities;
- Fluids, sounds, particles, components, recipes and other registered content.

Do not treat these classes as passive files that must never change. Extend them when the current feature reveals a reusable registration capability.

For a block that requires a BlockEntity, assess whether the existing registration API can register the block, its BlockItem and its BlockEntityType as one coherent feature or through a linked/helper registration method. Prefer an ergonomic, consistent API that prevents forgotten companion registrations and keeps registry ownership correct.

Before implementing such an API:
1. inspect the current Deferred Register implementation and usage sites;
2. trace registration order, registry keys, suppliers, holders and type dependencies;
3. check existing initialization classes and conventions;
4. design the smallest compatible extension;
5. update relevant call sites only when in scope;
6. verify registration order and compile-time correctness.

Do not invent method names or assume that a combined registration method is safe. Preserve existing registration APIs unless a deliberate compatible extension is justified. Do not create a second registration framework.

### 8.2 Abstract Core classes must be considered, not avoided by default

When a feature overlaps with behavior already represented by an abstract class in `withercore`, inspect that class and its subclasses before writing concrete feature code.

The agent must actively evaluate:
- extending the existing abstract class;
- adding a reusable method or protected extension point;
- extracting shared behavior into an appropriate existing abstraction;
- creating a new abstract base class when several related implementations can benefit;
- keeping the implementation concrete when abstraction would add needless complexity.

Do not reject an abstract class merely because it requires a small extension or because a direct implementation appears quicker. Equally, do not force inheritance where composition or a concrete implementation is better.

If an existing abstract class is not used, or a new one is not introduced despite an apparent reuse opportunity, explain the technical reason and present the most productive alternative. When multiple viable options exist, recommend one and state the trade-offs rather than silently choosing.

### 8.3 Shader infrastructure must be inspected and reused

Before creating, changing or wiring any shader-related feature, inspect all relevant classes under `withercore/client/shader/`.

Treat this package as the project's existing shader-control infrastructure. Identify its current shader lifecycle, registration/loading, uniforms, rendering hooks, resource conventions and reusable helpers before implementing the feature.

Extend or reuse the existing shader classes where they fit. Do not create a parallel shader manager, duplicate shader lifecycle, or one-off shader control path without first demonstrating why the existing system cannot support the requirement. If an extension is needed, update the reusable Core system and its documentation.

### 8.4 Common utilities and helpers are mandatory reuse candidates

Before implementing utility, math, rendering, inventory, resource, tick, color, IO, side/facing, GUI, sound, translation, energy, fluid or block helper behavior, search:
- `withercore/common/util/`
- `withercore/common/helper/`
- other relevant `withercore` packages, including `math` and client helpers where appropriate.

The agent is required to reuse applicable existing functions and classes. Do not write local duplicate logic when a suitable project helper exists.

If no suitable helper exists, assess whether the required behavior belongs in reusable Core:
- add a focused method to an existing helper when responsibilities match;
- add a new helper class in the appropriate package when it has a coherent reusable responsibility;
- add a reusable Core abstraction when multiple related features need the same behavior.

New reusable helpers and functions must be integrated into the project rather than left as isolated unused code. Their consumers must use the shared implementation. Avoid premature abstractions for strictly one-off behavior; explain why a local implementation is preferable when that is the case.

### 8.5 Every structural Core change requires system maintenance

When a task changes the structure or reusable capabilities of `withercore`—including adding, removing, moving or substantially changing a class, helper, abstract base class, shader service or registration API—the agent must participate in maintaining the system documentation.

As part of the same task, after the code change is verified:
1. update the relevant `.aistudio/knowledge/` document(s);
2. update or add the class/helper inventory, responsibility, package location and intended use;
3. document important public/protected methods, inputs, outputs and dependencies without inventing signatures;
4. record which existing/new classes are expected to reuse it;
5. update relevant examples, templates or workflows when the usage pattern changes;
6. add a concise entry to `.aistudio/CHANGELOG.md`;
7. check existing docs for stale references and correct only those affected by the task.

For a new helper, explicitly identify it as a shared Core helper and show where subsequent features should reuse it. A Core change is not considered fully handed off until both the implementation and its `.aistudio` knowledge entry are updated, or the agent clearly reports why documentation could not be updated.

Do not update documentation to claim code exists before the implementation is actually present and verified. Distinguish implemented, planned and proposed APIs.

### 8.6 Plan Mode Markdown backup is mandatory

When Plan Mode creates or updates a persistent Markdown plan/document that may overwrite an earlier AI Studio plan, preserve the previous version first.

- Backup directory: `.aistudio/backups/plan/`.
- Before overwriting an existing plan Markdown file, copy its complete current contents into a uniquely named backup.
- Use a timestamped name such as `YYYY-MM-DD_HH-mm-ss__original-name.md`; add a sequence suffix if a collision occurs.
- Never replace an earlier backup with a newer one.
- Never delete or silently truncate the original plan as part of backup creation.
- If no previous file exists, no backup is needed.
- Do not create recursive backups of files already stored in the backup directory.
- After backup, write the new plan and verify both the new file and backup exist and are readable.
- Mention the backup path in the task report.

This applies to persistent Plan Mode Markdown artifacts. It does not mean every temporary response or chat message must be written to disk.


## 9. Mandatory WitherCore source audit before Java feature work

For every authorized WitherUtils Java task, perform a targeted source audit before proposing or writing implementation code. This requirement is separate from, and does not weaken, the explicit Java authorization gate in section 2.

1. Read `.aistudio/knowledge/wither_core_inventory.md` and the relevant knowledge pages.
2. Inspect the actual current source files in the relevant package, including call sites and initialization/registration classes.
3. Search for existing classes, methods, abstract bases, helpers, utilities and shader services before creating new logic.
4. Treat the inventory as a path index only, never as proof of a method signature or behavior.
5. If the current checkout differs from the inventory, trust the checkout and update the inventory as part of the same task when the change is durable.
6. In the plan, explicitly list which existing Core systems will be reused, extended, or deliberately not used and why.
7. If a productive reusable Core extension is possible but outside the approved task scope, propose it and ask before expanding scope.

A task involving a BlockEntity must inspect both block registration and BlockEntity registration patterns. A task involving rendering/shaders must inspect the existing shader package and relevant renderer hooks. A task involving utility behavior must search both helper and util packages and relevant neighboring Core packages.

## 10. `.aistudio` is maintained as part of the engineering system

A durable WitherCore change is not complete until the implementation and its project knowledge are consistent. Use `workflows/maintain_aistudio_after_core_change.md` and `templates/core_change_record.md`.

Do not update docs ahead of implementation. Do not leave a new reusable Core class undocumented or unused when a shared consumer should adopt it. Report any documentation step that could not be completed.

## 11. Plan Mode Markdown overwrite protection

Follow `knowledge/plan_mode_backup.md` and `workflows/plan_mode_markdown_backup.md` before replacing an existing persistent Markdown plan. If the environment cannot create and verify the backup, stop before overwriting and tell the user. This is an instructed workflow, not a claim that the platform automatically performs backups.
