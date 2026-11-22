# WitherCore extension and maintenance policy

`withercore` is an evolving shared system, not a read-only collection of utility files. When implementing WitherUtils Java features, AI Studio must inspect it, reuse suitable capabilities, and extend it when a reusable improvement is justified.

## Required inspection areas

- `withercore/common/registration/` — Deferred Register implementations and registration helpers.
- `withercore/common/util/` — reusable gameplay, block, item, inventory, GUI, energy, fluid and other utilities.
- `withercore/common/helper/` — general helpers such as IO, color, rendering-related helpers, ticking, null handling and list helpers.
- `withercore/client/shader/` — existing shader controls and lifecycle.
- `withercore/` abstract classes and shared base types, plus `math` and relevant client packages.

The actual checkout is authoritative. The directory list above is a search guide derived from the provided project context, not a guarantee that every class or method still exists.

## Core reuse decision

For each feature, identify reusable existing classes first. Then decide whether to:
1. use an existing helper/base class unchanged;
2. extend an existing helper/base class with a reusable method or extension point;
3. add a new focused abstract class or helper;
4. keep feature-specific behavior local because abstraction would not be productive.

The agent must explain the decision when a relevant existing abstraction is not used. Do not avoid abstract classes by default, and do not add abstraction merely to increase class count.

## Documentation is part of the implementation

Any meaningful structural change to `withercore` must update the `.aistudio` knowledge system in the same task:
- package/class inventory;
- purpose and responsibility;
- extension/reuse guidance;
- dependencies and important API surface;
- affected examples/workflows;
- `.aistudio/CHANGELOG.md`.

Do not document planned APIs as implemented. Add a status label: `Implemented`, `Planned`, or `Proposed`.

## Frontend-to-Java translation

If a frontend prototype or behavior is the source of the requirement, extract its functional behavior and map it to WitherUtils Java/Core APIs. Do not copy React components, frontend state management or frontend-specific abstractions into Java Core.
