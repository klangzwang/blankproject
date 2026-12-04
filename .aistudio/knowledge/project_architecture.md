# Project architecture and work-area routing

This project has one active implementation area and one deliberately deferred long-term area. See `.aistudio/PROJECT_STATUS.md` and `.aistudio/AGENTS.md` for binding decisions.

## Current routing

- **Active Minecraft frontend/runtime:** `src/main/java/net/minecraft/` — TypeScript and Three.js. This is the sole current frontend implementation area.
- **Deferred WitherUtils Java mod:** `src/main/java/geni/` — Java / NeoForge / Minecraft 1.21.1. Preserve its knowledge and future place, but do not modify or port to it until the user explicitly resumes that work.
- **Superseded:** `src/main/java/net/frontend/` — old separate React frontend. Historical references to it are not current implementation instructions; do not recreate it.

The unusual `src/main/java/net/minecraft/` path is intentional even though its files are TypeScript. Do not move or rename it based on conventional Java layouts.

## Active frontend conventions

- `.ts` is the standard for classes, interfaces, enums, services, data models and logic.
- `.tsx` is only for a verified, approved JSX/React need; do not assume React is part of the current frontend.
- Use Java-oriented OOP: explicit types, classes/interfaces/enums, constructors, getters/setters where useful, controlled nullability and documented responsibilities.
- Keep UI, rendering, simulation, resources and input responsibilities separated according to existing project patterns.
- Extend existing classes and services; avoid duplicate renderers, loaders, GUI systems or state models.

## Historical Java architecture

The original WitherUtils API/Core/Main/Datagen documentation and examples remain available under `knowledge/`, `examples/` and `source_references/`. They describe the future Java mod area and must be verified against the live checkout before any future use. They do not authorize current Java work.

## Source references

`source_references/IMPLEMENTATION-PLAN.original.md` and `source_references/EXAMPLES.original.md` are preserved originals. Parts that describe the former React split or an optional Java migration are historical plans, not binding current status. The current status table in `PROJECT_STATUS.md` and `AGENTS.md` takes precedence.
