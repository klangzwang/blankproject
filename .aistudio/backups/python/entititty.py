import ast
from pathlib import Path

# Auf False setzen, um Dateien wirklich zu überschreiben!
DRY_RUN = False

# Dateinamen (mit Endung), die beim Leeren übersprungen werden sollen
EXCLUDED_FILES: set[str] = {
    "package-info.java",
}

DESCRIPTIONS_FILENAME = "descriptions.txt"


def load_descriptions(descriptions_path: Path) -> dict[str, str]:
    """Lädt Dictionary-Einträge aus einer Textdatei und gibt sie als dict zurück."""
    if not descriptions_path.exists():
        print(f"[WARNUNG] {descriptions_path.name} nicht gefunden – es werden keine Kommentare eingefügt.")
        return {}

    raw_content = descriptions_path.read_text(encoding="utf-8").strip()
    if not raw_content:
        return {}

    dict_literal = f"{{{raw_content}}}"
    parsed = ast.literal_eval(dict_literal)
    if not isinstance(parsed, dict):
        raise ValueError(f"{descriptions_path.name} muss Key-Value-Einträge im Python-Dict-Format enthalten.")

    return {str(k): str(v) for k, v in parsed.items()}


def get_comment_for_file(java_file: Path, descriptions: dict[str, str]) -> str | None:
    """Gibt eine Kommentarzeile zurück, falls für die Datei/Klasse eine Beschreibung hinterlegt ist."""
    class_name = java_file.stem
    description = descriptions.get(class_name)
    if description:
        single_line = " ".join(description.split())
        return f"// {class_name}: {single_line}\n"
    return None


def clear_java_files(
    root_dir: Path,
    descriptions: dict[str, str],
    dry_run: bool = True,
    excluded_files: set[str] | None = None,
) -> None:
    excluded = excluded_files or set()
    java_files = sorted(root_dir.rglob("*.java"))
    print(f"Gefundene .java-Dateien: {len(java_files)} (Modus: {'DRY_RUN' if dry_run else 'LIVE'})")

    matched_count = 0
    skipped_count = 0

    for java_file in java_files:
        if java_file.name in excluded:
            skipped_count += 1
            print(f"[ÜBERSPRUNGEN] {java_file.relative_to(root_dir)}")
            continue

        comment = get_comment_for_file(java_file, descriptions)
        new_content = comment if comment is not None else ""

        if comment is not None:
            matched_count += 1

        if dry_run:
            status = "mit Kommentar" if comment else "leer"
            print(f"[DRY_RUN] Würde leeren ({status}): {java_file.relative_to(root_dir)}")
        else:
            java_file.write_text(new_content, encoding="utf-8")
            print(f"[GESPEICHERT] {java_file.relative_to(root_dir)}")

    print(
        f"Fertig. Mit Kommentar: {matched_count} | Übersprungen: {skipped_count} | "
        f"Gesamt gefunden: {len(java_files)}"
    )


if __name__ == "__main__":
    script_dir = Path(__file__).resolve().parent
    descriptions = load_descriptions(script_dir / DESCRIPTIONS_FILENAME)
    clear_java_files(script_dir, descriptions=descriptions, dry_run=DRY_RUN, excluded_files=EXCLUDED_FILES)