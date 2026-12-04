# Workflow: future Java block / BlockItem / BlockEntity registration

**DEFERRED. This is a Java/NeoForge workflow and must not run during current frontend development. Requires explicit user resumption of the Java area and an approved feature scope.**

When later authorized:
1. Inspect the existing Deferred Register classes, registration holders and initialization order.
2. Inspect at least one existing registered block with a BlockEntity and one without, if present.
3. Map required registry entries: Block, BlockItem and BlockEntityType, plus any other related entry the requested feature requires.
4. Determine whether the existing registration API can be extended to express the relationship cohesively.
5. Prefer extending the existing registry/helper architecture over scattered repeated calls, but preserve compatibility.
6. Do not invent a helper or method signature before examining current code.
7. Implement the reusable registration capability only when it is safe and genuinely reduces repeated setup.
8. Migrate only the relevant approved call sites; do not mass-refactor unrelated registrations.
9. Add or update focused examples and knowledge describing the confirmed API.
10. Verify registration order, holders/suppliers, compilation and runtime constraints.

Report the design choice even when no API change is made.
