# Workflow: execute approved future Java migration (deferred)

**DEFERRED. Do not execute unless the user has explicitly resumed Java mod development and clearly approved the exact current `implementation_plan.md`.**

## Before start
1. Verify the user's explicit Java-area resumption and approval of the plan version.
2. Recheck repository status and intervening changes.
3. Reopen affected files and confirm the scope is unchanged.

## Implementation
1. Edit only approved files and steps.
2. Use existing patterns and APIs.
3. Work in small, reviewable steps.
4. Do not add features, refactorings, build changes or dependencies outside the approved plan.
5. If new requirements or architecture problems appear, stop and request an updated plan/approval.

## Completion
Do not claim success before verification. Hand off to `verify_migration.md`.
