# Workflow: verify future Java migration (deferred)

**DEFERRED. Use only after an explicitly resumed and approved Java implementation.**

## Checks
1. Review the diff against the approved plan.
2. Confirm only approved files changed.
3. Run the actual Gradle wrapper/tasks available in the repository.
4. Run existing tests where relevant.
5. Use datagen tasks only if they exist and are relevant.
6. Check resource paths, registry IDs, model/blockstate references and translations.
7. Check client/server loading boundaries and networking/persistence paths.
8. Document manual in-game steps if automated verification is insufficient.

## Result status
- PASS: check executed and passed.
- FAIL: check executed and failed; include relevant output.
- NOT RUN: not executed; explain why.
- PARTIAL: only partial verification possible; list open points.

## Output
Use `walkthrough.md` with actual commands, results and unresolved points. Never invent tests or claim a successful build that was not run.
