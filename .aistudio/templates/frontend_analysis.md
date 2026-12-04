# Minecraft frontend analysis

| UI / interaction requirement | Existing Minecraft frontend API/data | Reuse or missing API | Proposed responsibility boundary |
|---|---|---|---|
| [Feature] | [Existing TypeScript type/class] | [Reuse / gap] | [Screen/GUI vs runtime/world/rendering responsibility] |

Analyze the actual code under `src/main/java/net/minecraft/`. Do not assume a separate React frontend. Do not implement missing runtime behavior as a parallel UI-only workaround. Java porting remains deferred.
