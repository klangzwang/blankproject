# Integrated AI Studio workspace

This package integrates the supplied `IMPLEMENTATION-PLAN.md` and `EXAMPLES.md` into one `.aistudio` workspace.

## Contents
- `AGENTS.md` — primary agent contract, area routing and strict change controls.
- `knowledge/` — concise, navigable project knowledge for clone, resources, rendering, React and WitherUtils.
- `workflows/` — repeatable task workflows.
- `examples/` — extracted WitherUtils class examples grouped by responsibility.
- `templates/` — planning, task, walkthrough and migration templates.
- `source_references/` — verbatim copies of both original documents, retained to prevent information loss.

## Integration / cleanup
The original documents have **not** been discarded. After copying/merging this package into the project and reviewing the resulting `.aistudio` tree, the originals may be archived or removed from their former locations if desired. Keep `source_references/` unless you intentionally maintain another canonical archive.

## Install
Merge the `.aistudio/` directory from this archive into the project's existing `.aistudio/` directory. Review filename conflicts before overwriting anything. Do not replace the whole project `.aistudio` directory blindly; preserve existing artifacts such as `.aistudio/artifacts/brain/`.


## Version 2 additions

This revision adds explicit WitherCore extension/reuse rules:
- Deferred Register classes are extension points, including cohesive Block + BlockItem + BlockEntity registration where appropriate.
- Existing abstract Core classes must be evaluated; useful new abstractions may be introduced.
- Existing `withercore/client/shader/` infrastructure must be inspected and reused.
- Applicable `withercore/common/util/` and `common/helper/` methods must be reused.
- Structural/reusable Core changes require same-task updates to `.aistudio` knowledge, workflows/examples and changelog.
- Plan Mode must back up an existing persistent Markdown plan before overwriting it.

Merge this `.aistudio/` directory with the current project directory. Preserve existing project-specific `.aistudio` data and artifacts.
