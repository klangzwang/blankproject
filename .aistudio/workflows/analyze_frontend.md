# Workflow: analyze active Minecraft frontend (read-only)

## Goal
Understand the requested screen/UI/interaction or frontend behavior from the actual current TypeScript project before implementation.

## Steps
1. Identify the actual project entry point and relevant code under `src/main/java/net/minecraft/`.
2. Map existing screen, GUI, widget, HUD, input, state and renderer responsibilities relevant to the task.
3. Record visible states only where evidenced by the request or current implementation: initial, hover, focus, selected, disabled, loading, success, error and empty as applicable.
4. Trace interactions: click, drag, input, keyboard, scroll, navigation and contextual actions where applicable.
5. Follow the actual data model and state transitions in code.
6. Identify assets, icons, fonts, colors, spacing, dimensions and animation sources where relevant.
7. Record responsive behavior and edge cases only when applicable to the actual frontend.
8. Mark unclear requirements and assumptions as open questions.

## Output
Use `.aistudio/templates/frontend_analysis.md`.

## Boundaries
- Current frontend work is in `src/main/java/net/minecraft/`, TypeScript/Three.js.
- Do not assume or create a separate React frontend under `net/frontend/`.
- No Java porting or edits under `src/main/java/geni/`.
- No source modifications during read-only analysis.
- Do not add functionality not evidenced by the prototype or user request.
