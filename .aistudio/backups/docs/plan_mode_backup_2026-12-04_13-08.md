# Plan Mode Markdown backup protocol

This workflow prevents Plan Mode from silently overwriting persistent Markdown plans.

## Before writing or replacing a plan

1. Determine the exact destination file.
2. Check whether it already exists.
3. If it exists, copy its full contents to `.aistudio/backups/plan/`.
4. Name the backup with a timestamp, for example:
   `2026-11-22_14-35-10__implementation-plan.md`
5. If the name already exists, append `__01`, `__02`, etc. Never overwrite a backup.
6. Write the new plan only after the backup is safely created.
7. Verify that both the backup and new plan exist and contain readable content.
8. Report the backup path to the user.

Do not back up files inside `.aistudio/backups/plan/` into the same directory. If backup creation fails, do not overwrite the existing plan; report the blocker.
