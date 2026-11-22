# Install Version 3 as a replacement

The ZIP is intentionally packaged with one top-level directory: `.aistudio/`.

1. Back up your current live `.aistudio/` directory outside the project.
2. Extract `WitherUtils-AIStudio-Version-3.zip` at the project root.
3. Replace the old `.aistudio/` directory with the extracted one.
4. Restore from your backup any newer user-created artifacts that are not in this archive.
5. Do not restore old Version 1/2 instruction files over Version 3 files unless you intentionally want to revert them.
6. Reopen AI Studio and ask it to read `.aistudio/AGENTS.md`, `.aistudio/README.md`, and the knowledge index. Request an audit only; no source modifications during initialization.

The replacement is complete only after the folder tree is checked and the project-specific newer artifacts have been restored.
