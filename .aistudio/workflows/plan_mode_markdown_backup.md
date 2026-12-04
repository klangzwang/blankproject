# Workflow: protect Plan Mode Markdown files

Before Plan Mode overwrites an existing persistent Markdown plan (follow `.aistudio/AI_STUDIO_PRESERVATION_RULES.md` in full):
1. inspect the actual active filename (`implementations_plan.md` or `implementation_plan.md`) and read its full current content;
2. copy the full unmodified file to `.aistudio/berichte/` (never use `.aistudio/backups/plan/`);
3. give the copy a timestamped, collision-safe name (`implementations_plan_YYYY-MM-DD_HH-MM.md`);
4. verify the archive copy exists and is readable before overwriting;
5. preserve all earlier archives without overwriting;
6. archive the final completed plan under `.aistudio/berichte/` as well and report all paths.

If a backup cannot be created or verified, do not overwrite the existing plan.
