from pathlib import Path

# Auf False setzen, um Dateien wirklich umzubenennen!
DRY_RUN = False

# Falls eine gleichnamige .ts-Datei bereits existiert:
# False = überspringen (sicher), True = existierende .ts-Datei überschreiben
OVERWRITE_EXISTING = False

# Optional: Dateinamen (mit Endung), die nicht umbenannt werden sollen
EXCLUDED_FILES: set[str] = {
    "package-info.java",
}


def rename_java_to_ts(
    root_dir: Path,
    dry_run: bool = True,
    overwrite: bool = False,
    excluded_files: set[str] | None = None,
) -> None:
    excluded = excluded_files or set()
    java_files = sorted(root_dir.rglob("*.java"))
    print(f"Gefundene .java-Dateien: {len(java_files)} (Modus: {'DRY_RUN' if dry_run else 'LIVE'})")

    renamed_count = 0
    skipped_count = 0
    conflict_count = 0

    for java_file in java_files:
        if java_file.name in excluded:
            skipped_count += 1
            print(f"[ÜBERSPRUNGEN] {java_file.relative_to(root_dir)}")
            continue

        ts_file = java_file.with_suffix(".ts")

        if ts_file.exists() and not overwrite:
            conflict_count += 1
            print(f"[KONFLIKT - ÜBERSPRUNGEN] Ziel existiert bereits: {ts_file.relative_to(root_dir)}")
            continue

        renamed_count += 1
        if dry_run:
            print(
                f"[DRY_RUN] {java_file.relative_to(root_dir)} -> {ts_file.name}"
            )
        else:
            if ts_file.exists() and overwrite:
                ts_file.unlink()
            java_file.rename(ts_file)
            print(f"[UMBENANNT] {java_file.relative_to(root_dir)} -> {ts_file.name}")

    print(
        f"Fertig. Umbenannt: {renamed_count} | Übersprungen: {skipped_count} | "
        f"Konflikte: {conflict_count} | Gesamt gefunden: {len(java_files)}"
    )


if __name__ == "__main__":
    script_dir = Path(__file__).resolve().parent
    rename_java_to_ts(
        script_dir,
        dry_run=DRY_RUN,
        overwrite=OVERWRITE_EXISTING,
        excluded_files=EXCLUDED_FILES,
    )