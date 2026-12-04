# Install Version 4 safely

This archive contains one top-level directory: `.aistudio/`.

1. Pause AI Studio editing for the project.
2. Back up the **current live** `.aistudio/` directory outside the repository.
3. Extract the archive at the project root.
4. Compare the extracted `.aistudio/` with the live directory. The archive is based on the user-supplied snapshot and cannot contain later local artifacts.
5. Replace or merge the live directory with this package only after the comparison.
6. Restore newer user-created files from the backup, especially files under `artifacts/`, `brain/` and task-specific plan folders. Do not overwrite the updated `AGENTS.md` or current status documents with old versions.
7. Open the project and run `AI_STUDIO_INITIALIZATION_PROMPT.md`.
8. Require a read-only audit before implementation.

The package does not modify project source code or GitHub. Keep the backup until AI Studio has read the new instructions and confirmed the expected folder structure.
