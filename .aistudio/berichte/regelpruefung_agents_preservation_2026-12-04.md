# Prüfbericht: Abgleich `.aistudio/AGENTS.md` ↔ `.aistudio/AI_STUDIO_PRESERVATION_RULES.md` ↔ Projektstruktur

**Prüfdatum:** 2026-12-04  
**Geprüfte Dokumente:**
- `.aistudio/AGENTS.md` (201 Zeilen, 19.161 Bytes)
- `.aistudio/AI_STUDIO_PRESERVATION_RULES.md` (154 Zeilen, 8.172 Bytes)
- Quervergleich mit `.aistudio/knowledge/plan_mode_backup.md`, `.aistudio/workflows/plan_mode_markdown_backup.md`, `.aistudio/workflows/implement_frontend.md` sowie der realen Projektstruktur (`index.html`, `package.json`, `vite.config.ts`, `src/`, `.aistudio/`).

**Status:** Reine Analyse und Dokumentation. Es wurden keine bestehenden Dateien verändert, ersetzt oder gelöscht.

---

## 1. Gesamtbewertung

Beide Dokumente verfolgen grundsätzlich ein kompatibles Ziel: `.aistudio/AGENTS.md` steuert den fachlichen und dateibezogenen Entwicklungs-Scope (`net/minecraft/` aktiv, `geni/` zurückgestellt, `net/frontend/` abgeschafft, Platzhalter *in place* ausfüllen), während `.aistudio/AI_STUDIO_PRESERVATION_RULES.md` den Datenerhalt und Backups vor Überschreibungen/Löschungen absichert.

Im direkten Detail- und Strukturabgleich bestehen jedoch **konkrete Widersprüche bei Sicherungspfaden, Dateinamen und Einstiegspunkt-/React-Regeln**, die vor einer Code- oder Plan-Ausführung geklärt werden sollten.

---

## 2. Gegenseitige Widersprüche und Abgleich nach Themenfeldern

### 2.1 Einstiegspunkt (`main.tsx` vs. `Main.ts` vs. `index.html`)

- **Festlegung in `AGENTS.md`:**
  - Abschnitt 1, 3.1 und 4.2 erlauben `main.tsx` ausdrücklich als einzige neue Frontend-Quelldatei-Ausnahme (`.tsx`), *sofern ein Einstiegspunkt benötigt wird und noch kein geeigneter Einstiegspunkt existiert* („Reuse an existing suitable entry point if one exists“).
  - Gleichzeitig fordern Abschnitt 4.1 und 4.3, vorhandene leere/kommentierte Dateien am Originalort auszufüllen und keine neuen Quelldateien zu erfinden.
- **Abgleich mit `AI_STUDIO_PRESERVATION_RULES.md`:**
  - Keine direkte Einstiegspunkt-Vorgabe; Abschnitt 5 schützt jedoch bestehende Konfigurations- und Arbeitsdateien vor ungesichertem Überschreiben (relevant für `index.html` / `vite.config.ts`).
- **Abgleich mit der Projektstruktur (Unklarheiten):**
  1. **Kein definierter Zielpfad für `main.tsx`:** `AGENTS.md` nennt nicht, wo `main.tsx` im Bedarfsfall liegen darf (`/main.tsx`, `/src/main.tsx` oder unter `src/main/java/net/minecraft/...`).
  2. **Vorhandener Platzhalter `Main.ts`:** Unter `src/main/java/net/minecraft/client/main/Main.ts` existiert bereits eine `0`-Byte-Platzhalterdatei, während `index.html` aktuell `<div id="root"></div>` ohne `<script type="module">` enthält. Es ist unklar, ob `Main.ts` als bestehender Einstiegspunkt auszufüllen ist oder ob `main.tsx` bevorzugt wird.

### 2.2 Vorhandene Platzhalter (`Player.ts`, `Inventory.ts`, `Gui*`, `gametest/*`)

- **Festlegung in `AGENTS.md`:** Abschnitt 4.1, 4.3 und 4.5 schreiben zwingend vor, bestehende leere oder nur kommentierte Dateien (explizit `Player.ts` und `Inventory.ts`) direkt an ihrem Ort auszufüllen und bei fehlenden Klassen/Tests/Modulen zu stoppen und um Freigabe zu fragen.
- **Abgleich mit `AI_STUDIO_PRESERVATION_RULES.md`:** Abschnitt 1, 5 und 8 untersagen kommentarloses Ersetzen relevanter Dateien und verlangen vorherige Prüfung/Sicherung.
- **Abgleich mit der Projektstruktur:**
  - Von 4.848 `.ts`-Dateien unter `src/main/java/net/minecraft/` sind 4.806 Dateien Platzhalter (635 Kommentar-Einzeiler, 4.171 `0`-Byte-Dateien), während 42 Dateien echten Code enthalten.
  - `npx tsc --noEmit` scheitert aktuell mit **9 Fehlern**, weil `Player.ts` und `Inventory.ts` auf Einzeiler-Kommentare reduziert wurden. Hier greifen `AGENTS.md` 4.3 (in place vervollständigen) und `AI_STUDIO_PRESERVATION_RULES.md` (kein Datenverlust) grundsätzlich sauber ineinander — lediglich für nicht vorhandene Nicht-Vanilla-Dateien (z. B. eigene UI-Helper oder neue Testdateien außerhalb `gametest/`) müsste vorab eine Ausnahme nach 4.5 genehmigt werden.

### 2.3 React / TypeScript (`.ts` vs. `.tsx`, `package.json`, `vite.config.ts`)

- **Festlegung in `AGENTS.md`:**
  - Abschnitt 1 & 3.1: `.ts` mit Java-OOP ist Standard; `net/frontend/` bleibt abgeschafft; *„Do not assume React is present or needed“*; keine zusätzlichen `.tsx`-Dateien neben `main.tsx`.
  - Gleichzeitig gestattet Abschnitt 1 & 4.2 ausdrücklich `main.tsx` (`.tsx`).
- **Abgleich mit der Projektstruktur (Spannung / Unklarheit):**
  - `package.json` enthält weiterhin `react`, `react-dom`, `@vitejs/plugin-react`, `lucide-react`, `motion`, `zustand` (sowie `express`, `@google/genai`), und `vite.config.ts` aktiviert `react()`, obwohl `src/` aktuell **0 Importe** dieser Pakete und **0 `.tsx`-Dateien** enthält.
  - Es ist ungeklärt, ob UI/HUD/Screens rein in `.ts` (über die bestehenden Platzhalter `Gui.ts`, `GuiGraphics.ts`, `Screen.ts`, `AbstractContainerScreen.ts` mit DOM/Canvas) gebaut werden sollen und `main.tsx` nur optional ohne JSX/React (bzw. gar nicht, zugunsten von `Main.ts`) eingesetzt wird, oder ob im Einstiegspunkt `main.tsx` bewusst React verwendet werden darf.

### 2.4 Dateierstellung (`AGENTS.md` Abschnitt 4 vs. `AI_STUDIO_PRESERVATION_RULES.md`)

- **Spannungsfeld:**
  - `AGENTS.md` Abschnitt 4.1 untersagt neue Dateien/Ordner strikt (mit Ausnahme von `main.tsx` nach 4.2), bezieht dies in 4.1/4.2 auf das aktive Frontend unter `src/main/java/net/minecraft/`.
  - `AI_STUDIO_PRESERVATION_RULES.md` verlangt hingegen aktiv das Erstellen neuer Archiv-, Backup- und Berichtsdateien unter `.aistudio/berichte/` und `.aistudio/backups/scripts/` und erwähnt in Abschnitt 4 selbst erstellte Python-Hilfsskripte.
  - **Hinweis:** Die Trennung (Produktionscode = keine neuen Quelldateien vs. `.aistudio/` = Sicherungs-/Berichtsartefakte) ist logisch auflösbar, wird in `AGENTS.md` Abschnitt 4 aber noch nicht explizit abgegrenzt.

### 2.5 Sicherungspfade und Dateinamen (**Direkte Widersprüche**)

| Thema | `AGENTS.md` (plus `knowledge/` / `workflows/`) | `AI_STUDIO_PRESERVATION_RULES.md` | Aktuelle Projektstruktur |
|---|---|---|---|
| **Plan-Backup-Ordner** | `.aistudio/backups/plan/` (Abschnitt 9.6 & 12, `plan_mode_backup.md`) | `.aistudio/berichte/` (Abschnitt 3, 6 & 7) | Beide Ordner existieren (`.aistudio/backups/plan/README.md` + `.aistudio/berichte/`). |
| **Name der Plan-Datei** | „persistent Markdown plan“ (in `plan_mode_backup.md` / Artifact: `implementation_plan.md`) | `implementations_plan.md` (mit zusätzlichem `s`) | Im Artifact-Ordner existiert `implementation_plan.md` (ohne `s`). |
| **Backup-Ordner für Skripte** | Nicht geregelt | `.aistudio/backups/scripts/` (Abschnitt 4 & 6) | Tatsächlich vorhanden ist `.aistudio/backups/python/` (`entititty.py`, `rename.py`, `descriptions.txt`); `backups/scripts/` fehlt. |
| **Gegenseitige Verweise** | Kein Verweis auf `AI_STUDIO_PRESERVATION_RULES.md`; Abschnitt 11 verweist fehlerhaft auf „*this changelog*“ | Verweist explizit auf `AGENTS.md` (Einleitung) | Im `.aistudio/`-Root liegt zusätzlich eine leere `0`-Byte-Datei `7319271d-6d1f-4e96-8c98-9f649bfc6b8d`. |
| **Git / GitHub-Sync** | Abschnitt 2 & 7 verlangen GitHub-Check und Diff-Review (`klangzwang/blankproject`, `main`) | Keine Git-Sonderregeln | Container hat lokal kein `.git/`; `neoforge.zip` liegt nur auf GitHub, `bun.lock` & Artifact nur lokal. |

---

## 3. Zusammenfassung aller noch bestehenden Unklarheiten

1. **Plan-Backup-Ziel:** Sollen künftige Plan-Backups nach `.aistudio/backups/plan/` (wie in `AGENTS.md` / `workflows/plan_mode_markdown_backup.md`), nach `.aistudio/berichte/` (wie in `AI_STUDIO_PRESERVATION_RULES.md`) oder in beide Ordner geschrieben werden?
2. **Skript-Backup-Ziel:** Gilt künftig `.aistudio/backups/scripts/` oder das bereits existierende `.aistudio/backups/python/`?
3. **Plan-Dateiname:** Bezieht sich Abschnitt 3 von `AI_STUDIO_PRESERVATION_RULES.md` (`implementations_plan.md`) verbindlich auf `implementation_plan.md` im Artifact-Bereich `.aistudio/artifacts/brain/7319271d-6d1f-4e96-8c98-9f649bfc6b8d/`?
4. **Einstiegspunkt (`Main.ts` vs. `main.tsx`):** Soll für den Start von `Minecraft.ts` die bereits existierende Platzhalterdatei `src/main/java/net/minecraft/client/main/Main.ts` vervollständigt oder stattdessen ein neues `main.tsx` (und an welchem exakten Pfad, mit oder ohne React) angelegt werden?
5. **UI-Technologie & Alt-Abhängigkeiten:** Soll die GUI komplett in `.ts` ohne React entstehen, und sollen ungenutzte Pakete/Plugins (`react`, `@vitejs/plugin-react`, `zustand`, `motion`, `@google/genai`, `express`) perspektivisch erhalten bleiben oder bereinigt werden?

---

*Prüfbericht erstellt ohne Änderungen an bestehenden Dateien. Bereit für Rückmeldung und Freigabe.*
