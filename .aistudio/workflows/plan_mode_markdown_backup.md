# Workflow: protect Plan Mode Markdown files

Before Plan Mode overwrites an existing persistent Markdown plan:
1. copy the full current file to `.aistudio/backups/plan/`;
2. give the copy a timestamped, collision-safe name;
3. verify the backup before overwriting;
4. preserve all earlier backups;
5. report the backup path.

If a backup cannot be created, do not overwrite the existing plan.
