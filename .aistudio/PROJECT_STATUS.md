# Project status and agreed boundaries

Last documented: 2026-12-04. This records the user's current decisions; it is not a substitute for checking the live source tree.

## Active area — Minecraft frontend

- **Status:** ACTIVE.
- **Path:** `src/main/java/net/minecraft/`.
- **Technology:** TypeScript and Three.js.
- **File convention:** `.ts` for classes, interfaces, enums, services, models and logic. `.tsx` only when JSX/React is genuinely required by the verified current architecture and specifically approved.
- **Scope:** Minecraft-inspired frontend/runtime systems, including UI/screens/GUI, rendering, resources, world interaction and supporting systems, according to the actual existing repository structure.
- **Architecture:** Java-oriented OOP style; explicit types and clear responsibilities; extend existing systems rather than creating parallel implementations.

## Deferred area — WitherUtils Java mod

- **Status:** DEFERRED / FUTURE DEVELOPMENT AREA.
- **Path documented in the existing knowledge:** `src/main/java/geni/`.
- **Technology:** Java / NeoForge, Minecraft 1.21.1.
- **User decision:** This area remains part of the long-term project vision. Nothing in the Java frontend-porting plan has changed. There are currently no changes or plans for Java porting. The subject will be revisited at an appropriate time by mutual decision.
- **Current permission:** No Java porting, no Java source edits, no speculative adapter/API work, no Java resource/registration/build changes.
- **Reopening condition:** The user explicitly decides to resume the Java area and defines/approves the scope. A request to continue frontend development is not sufficient.

## Superseded architecture

The older separate React frontend path `src/main/java/net/frontend/` and its React-consumer architecture are historical/superseded. Do not recreate that area or treat old React-specific instructions as current. Preserve old source references where they help explain the project's history.

## Shared source and collaboration

- GitHub repository: `https://github.com/klangzwang/blankproject`.
- Current GitHub code is the technical source of truth; inspect it before each task.
- ChatGPT supports planning, architecture, prompt preparation and review.
- AI Studio inspects/implements the approved task, verifies it and reports results.
- The user approves scope and architectural decisions.
- The user commonly transfers a prepared prompt to AI Studio; the resulting current project state is expected to be synchronized to GitHub. Re-read GitHub before subsequent work.

## Change control

Any status change must be explicit. Until then, use these labels consistently: **Minecraft frontend = ACTIVE**; **Java mod porting = DEFERRED**.
