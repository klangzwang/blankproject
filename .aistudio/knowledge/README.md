# Knowledge index

Read `.aistudio/AGENTS.md` first and `.aistudio/PROJECT_STATUS.md` for the binding active/deferred status. The live GitHub repository is authoritative for current code; this index is a navigation map, not proof that a documented file or API still exists.

## Current project and active frontend
- `00_project_overview.md` — current status plus historical WitherUtils context.
- `project_architecture.md` — current work-area routing; superseded React split; deferred Java area.
- `minecraft_clone.md` — TypeScript / Three.js Minecraft abstraction responsibilities.
- `resources_and_assets.md` — resource source-of-truth and loading rules.
- `blockstates_and_models.md` — blockstate and model loading.
- `threejs_rendering.md` — rendering responsibilities.
- `11_code_conventions.md` and `coding_conventions.md` — coding and quality conventions; verify against live project.
- `react_frontend.md` — historical/superseded note; do not follow as current architecture.

## Preserved future WitherUtils Java / WitherCore reference — currently deferred

The following pages are retained for a future phase only. They do not authorize Java source changes now.
- `01_architecture.md` — historical API/Core/Main/Datagen architecture.
- `02_api_module.md`, `03_core_module.md`, `04_main_mod.md`, `05_registration.md`, `06_datagen.md`, `07_blocks_items_entities.md`, `08_menus_gui.md`, `09_networking.md`, `10_helpers_utilities.md` — Java module and feature references.
- `deferred_registration.md` — registration architecture and future feature-level registration requirements.
- `witherutils_java_architecture.md` — future Java architecture reference.
- `wither_core_inventory.md` — file-path inventory from a supplied project archive; verify every path in the current checkout.
- `witherutils_core_extension_policy.md` and `shader_util_reuse.md` — future Core reuse/extension policies.
- `witherutils_examples.md` and `../examples/` — reference patterns, not drop-in code.

## Historical source material
- `../source_references/IMPLEMENTATION-PLAN.original.md` — original complete plan; includes superseded React and optional Java migration proposals.
- `../source_references/EXAMPLES.original.md` — original examples.

## Plan Mode and backups
- `plan_mode_backup.md` — persistent Markdown backup requirements.
- `../workflows/plan_mode_markdown_backup.md` — operational workflow.
- `../backups/plan/README.md` — backup directory rules.

## Maintenance
When active frontend architecture or durable shared capabilities change, update the relevant knowledge page and `.aistudio/CHANGELOG.md` after verifying the code. Keep proposed, planned and implemented behavior distinct. Java Core documentation updates belong to a future explicitly authorized Java task, not routine frontend work.
