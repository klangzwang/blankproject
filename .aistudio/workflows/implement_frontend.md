# Workflow: active Minecraft frontend UI and interaction

This workflow's filename is retained for compatibility with the existing knowledge tree. It does **not** refer to the former separate React frontend.

1. Confirm the request belongs to the active Minecraft frontend under `src/main/java/net/minecraft/`.
2. Inspect the current repository, actual entry point, relevant packages and existing screen/GUI/input classes.
3. Identify existing runtime, world, resource and renderer APIs required by the feature.
4. Use TypeScript `.ts` by default. Use `.tsx`/React only if the current codebase demonstrably requires it and the user explicitly approves that direction.
5. Keep UI/presentation responsibilities separate from world state, simulation, resource loading and rendering responsibilities, following actual existing patterns.
6. Extend existing GUI/toolkit/screen systems; do not create parallel frameworks or duplicate game logic.
7. Implement only the approved behavior and states. Do not invent unspecified UI states or features.
8. Run relevant type/build checks that actually exist in the repository and report exact results.
9. Do not create or modify Java mod code as a side effect. Java porting remains deferred.
