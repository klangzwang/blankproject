# Workflow: update .aistudio after a reusable Core change (future Java phase only)

**DEFERRED. Run only after the user explicitly resumes Java mod development and approves a Core change.**

Run this workflow whenever an authorized future Java task adds, removes, moves or meaningfully changes a shared `withercore` class, helper, abstract base class, shader API or registration API.

1. Inspect the actual diff and identify the durable architectural change.
2. Update the relevant `.aistudio/knowledge/` file with the confirmed package, class responsibility and reuse instructions.
3. Record only signatures and behavior verified in source.
4. Update/add an example if the usage pattern changed.
5. Update relevant workflow instructions so future tasks discover and use the new capability.
6. Update `.aistudio/CHANGELOG.md` with date, feature, paths and consumers.
7. Search the `.aistudio` docs for stale descriptions of the affected API.
8. Verify that docs do not describe proposed or planned code as implemented.
9. Include these documentation changes in the task report.

If no suitable knowledge file exists, create one and link it from `knowledge/README.md`. This maintenance rule does not authorize or initiate Java work.
