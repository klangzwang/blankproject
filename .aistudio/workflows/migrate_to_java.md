# Workflow: future WitherUtils Java release implementation

**DEFERRED. Do not execute this workflow unless the user explicitly resumes Java mod development and approves a concrete implementation scope.** The current project decision is that no Java porting changes or plans are active.

After an explicit future resumption and approval:
1. Reconfirm the authorized feature, scope and current Java-area status.
2. Inspect current source and versioned APIs; treat examples and old inventories as navigation/reference only.
3. Reuse existing API/Core/Main/Datagen classes and registrations.
4. Implement only the approved feature in the appropriate `geni` package.
5. Preserve client/server separation, registration conventions, serialization and sync patterns.
6. Add datagen and assets only where required by the approved feature.
7. Run Gradle compile/test tasks available in the repository.
8. Report all changed files, build result and unresolved runtime checks.

A frontend task, prototype, mapping document or generic “continue” does not reopen this workflow.
