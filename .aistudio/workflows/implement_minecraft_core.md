# Workflow: implement active Minecraft frontend/runtime abstraction

1. Confirm the task belongs to the active `src/main/java/net/minecraft/` TypeScript area.
2. Read `.aistudio/AGENTS.md` and the relevant knowledge pages.
3. Inspect existing package structure, classes, interfaces, entry points and stubs in the current GitHub checkout.
4. Identify the precise Minecraft-inspired behavior required; do not attempt to implement unrelated vanilla APIs.
5. Trace required resource data to the actual resource tree and existing loader pipeline.
6. Implement the smallest reusable abstraction that fits the existing architecture and concrete use case.
7. Avoid hardcoded content, duplicate loaders, resource copies and parallel systems.
8. Preserve explicit TypeScript types and Java-oriented OOP conventions.
9. Add focused tests or validation where the project supports them.
10. Do not edit `src/main/java/geni/`, Java build configuration or Java resources. Java porting is deferred.
11. Report compatibility scope, changed files, checks and known gaps.
