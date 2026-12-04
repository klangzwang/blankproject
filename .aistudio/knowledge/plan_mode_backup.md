# Plan Mode Markdown backup protocol

This protocol prevents Plan Mode from silently overwriting persistent Markdown plans and aligns with `.aistudio/AI_STUDIO_PRESERVATION_RULES.md`.

## Before writing or replacing a plan

1. Determine the exact destination file and inspect the actual filename in the repository (`implementations_plan.md` or existing `implementation_plan.md`). Never rename solely to match spelling.
2. Check whether it already exists.
3. If it exists, copy its full complete contents to `.aistudio/berichte/` before overwriting. Do not use `.aistudio/backups/plan/`.
4. Name the archive copy with a unique timestamp, for example:
   `implementations_plan_2026-12-04_16-30.md`
5. If that target name already exists, append a new timestamp or version suffix (`_v2`, `_01`). Never overwrite an earlier archive.
6. Verify that the archive copy exists and contains complete readable content before replacing the active plan.
7. Write or update the active plan, and archive the finished plan version under `.aistudio/berichte/` as well if not already archived.
8. Report the original path, archive path, and verification result to the user.

Do not recursively back up files already stored inside `.aistudio/berichte/`. If backup creation fails, do not overwrite the existing plan; stop and report the blocker.
