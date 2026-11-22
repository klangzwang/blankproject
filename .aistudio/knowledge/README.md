# Knowledge index

Read `.aistudio/AGENTS.md` first. This index is the navigation map; the actual current source code remains authoritative.

## Project foundation and original architecture
- `00_project_overview.md` — project overview from the supplied WitherUtils project snapshot.
- `01_architecture.md` — architecture overview.
- `project_architecture.md` — three-area separation and project-wide architecture.
- `coding_conventions.md` — coding conventions.
- `11_code_conventions.md` — original numbered convention reference.
- `../source_references/IMPLEMENTATION-PLAN.original.md` — complete original implementation plan.

## Minecraft clone and assets
- `minecraft_clone.md` — TypeScript / Three.js clone scope.
- `resources_and_assets.md` — resource source-of-truth and loading rules.
- `blockstates_and_models.md` — blockstate and model loading.
- `threejs_rendering.md` — rendering responsibilities.
- `react_frontend.md` — frontend boundary; frontend is not the Java release implementation.

## WitherUtils Java / WitherCore
- `witherutils_java_architecture.md` — API/Core/Main/Datagen architecture.
- `02_api_module.md` — API module reference.
- `03_core_module.md` — Core module reference.
- `04_main_mod.md` — main mod reference.
- `05_registration.md` and `deferred_registration.md` — registration architecture and feature-level registration requirements.
- `06_datagen.md` — data generation.
- `07_blocks_items_entities.md` — blocks, items and entities.
- `08_menus_gui.md` — menus and GUI.
- `09_networking.md` — networking.
- `10_helpers_utilities.md` — helper and utility reference.
- `wither_core_inventory.md` — exact file-path inventory from the supplied full project archive; verify current source before use.
- `witherutils_core_extension_policy.md` — mandatory Core reuse and extension policy.
- `shader_util_reuse.md` — shader, helper and utility reuse.
- `witherutils_examples.md` — example navigation.
- `../examples/` — concrete examples split by responsibility.
- `../source_references/EXAMPLES.original.md` — complete original examples document.

## Plan Mode and backups
- `plan_mode_backup.md` — persistent Markdown backup requirements.
- `../workflows/plan_mode_markdown_backup.md` — operational backup workflow.
- `../backups/plan/README.md` — backup directory rules.

## Maintenance rule
Whenever a reusable WitherCore capability changes, update the relevant knowledge document and this index in the same task. Update `wither_core_inventory.md` when the class/file inventory changes. Record the change in `../CHANGELOG.md`.
