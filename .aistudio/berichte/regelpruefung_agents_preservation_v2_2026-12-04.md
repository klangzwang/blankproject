# Prüfbericht v2: Abgleich `.aistudio/AGENTS.md` ↔ `.aistudio/AI_STUDIO_PRESERVATION_RULES.md` ↔ Projektstruktur

**Prüfdatum:** 2026-12-04 (Folgeprüfung nach Aktualisierung beider Regeldateien)  
**Geprüfte Dokumente:**
- `.aistudio/AGENTS.md` (206 Zeilen, 21.448 Bytes)
- `.aistudio/AI_STUDIO_PRESERVATION_RULES.md` (158 Zeilen, 9.253 Bytes)
- Quervergleich mit `.aistudio/knowledge/plan_mode_backup.md`, `.aistudio/workflows/plan_mode_markdown_backup.md` sowie der aktuellen Projektstruktur (`index.html`, `package.json`, `vite.config.ts`, `src/`, `.aistudio/`).

**Status:** Reine Analyse und Dokumentation. Es wurden keine bestehenden Dateien verändert, ersetzt oder gelöscht; der frühere Bericht `.aistudio/berichte/regelpruefung_agents_preservation_2026-12-04.md` blieb unverändert erhalten.

---

## 1. Aufgelöste Widersprüche gegenüber v1

Durch die Aktualisierung beider Dateien wurden die zentralen Konflikte zwischen `AGENTS.md` und `AI_STUDIO_PRESERVATION_RULES.md` direkt aufgelöst:

- **Gegenseitige Vorrangregelung:** `AGENTS.md` (Einleitung) verweist nun verbindlich auf `AI_STUDIO_PRESERVATION_RULES.md` für Backups und Archivierung; `AI_STUDIO_PRESERVATION_RULES.md` (Einleitung) grenzt klar ab: Sicherung/Aufbewahrung = Vorrang `AI_STUDIO_PRESERVATION_RULES.md`, Architektur/Umfang = Vorrang `AGENTS.md`.
- **Plan-Archivort in den Hauptdokumenten:** Beide Dateien legen nun übereinstimmend `.aistudio/berichte/` als verbindlichen Archivort fest und untersagen `.aistudio/backups/plan/` (`AGENTS.md` 9.6 & 12; `AI_STUDIO_PRESERVATION_RULES.md` 7).
- **Plan-Dateiname:** Beide Dokumente definieren `implementations_plan.md` als kanonischen Namen und verlangen zugleich die vorherige Prüfung der tatsächlich im Repo vorhandenen Schreibweise (`implementation_plan.md` im Artifact-Ordner), ohne eigenmächtiges Umbenennen.
- **Einstiegspunkt & `.tsx` / React:** `AGENTS.md` (3.1 & 4.2) legt nun eindeutig `src/main.tsx` (root-relativ) als erlaubten Vite-Einstiegspunkt fest, grenzt diesen klar von `src/main/java/net/minecraft/client/main/Main.ts` ab und stellt klar, dass `.tsx` allein kein React/JSX erzwingt und React-Dependencies nicht eigenmächtig entfernt oder geändert werden dürfen.

---

## 2. Themenbezogener Prüfabgleich

| Themenfeld | Befund `AGENTS.md` ↔ `AI_STUDIO_PRESERVATION_RULES.md` | Befund gegenüber aktueller Projektstruktur |
|---|---|---|
| **Einstiegspunkt** | Harmonisiert: `src/main.tsx` darf bei Bedarf als Vite-Bootstrap angelegt/verdrahtet werden; `Main.ts` ist als Minecraft-Startklasse separat *in place* zu vervollständigen. | `index.html` besitzt `<div id="root"></div>`, aber kein `<script type="module">`; `src/main.tsx` existiert noch nicht; `src/main/java/net/minecraft/client/main/Main.ts` ist `0` Bytes leer. |
| **Vorhandene Platzhalter** | Konsistent: `AGENTS.md` (4.1, 4.3, 4.5, 4.6) verlangt strikt *in-place*-Implementierung (inkl. `Player.ts`, `Inventory.ts`, `Gui*`, `gametest/*`); `AI_STUDIO_PRESERVATION_RULES.md` sichert bestehende Dateien vor Verlust. | 4.806 von 4.848 `.ts`-Dateien unter `net/minecraft/` sind Platzhalter (`635` Kommentar-Einzeiler, `4.171` mit `0` Bytes); `npx tsc --noEmit` meldet 9 Fehler wegen `Player.ts` und `Inventory.ts`. |
| **React / TypeScript** | Konsistent im Regelwerk: `.ts` Standard, `net/frontend/` verboten, keine weiteren `.tsx`-Dateien außer `src/main.tsx`, React-Deps nicht eigenmächtig anfassen. | `package.json` (`react`, `react-dom`, `zustand`, `motion`, `lucide-react`, etc.) und `vite.config.ts` (`react()`) sind weiterhin konfiguriert, in `src/` aber `0`-mal importiert. |
| **Dateierstellung** | Durch Vorrangregel weitgehend geklärt, aber formal noch leicht unscharf (s. Abschnitt 3). | `.aistudio/berichte/` enthält nun Berichte; `.aistudio/backups/scripts/` existiert nicht. |
| **Sicherungspfade** | Hauptdokumente sind sich einig (`.aistudio/berichte/`), aber **verlinkte Unterdokumente widersprechen noch** (s. Abschnitt 3). | `.aistudio/backups/plan/` (mit `README.md`), `.aistudio/backups/python/` (`entititty.py`, `rename.py`, `descriptions.txt`) und `.aistudio/berichte/` existieren parallel. |

---

## 3. Noch bestehende Widersprüche und Unklarheiten

1. **Direkter Widerspruch in `AGENTS.md` Abschnitt 12 ↔ verlinkte Backup-Dokumente:**
   - `AGENTS.md` Zeile 205 untersagt `.aistudio/backups/plan/` ausdrücklich, verweist in Zeile 200 aber weiterhin verbindlich auf `.aistudio/knowledge/plan_mode_backup.md` und `.aistudio/workflows/plan_mode_markdown_backup.md`.
   - **Beide verlinkten Dateien sind unverändert** und schreiben weiterhin zwingend `.aistudio/backups/plan/` vor (`plan_mode_backup.md` Z. 9; `plan_mode_markdown_backup.md` Z. 4).
2. **Skript-Sicherungspfad (`.aistudio/backups/scripts/` vs. `.aistudio/backups/python/`):**
   - `AI_STUDIO_PRESERVATION_RULES.md` (Abschnitt 4 & 6) legt `.aistudio/backups/scripts/` als verbindlichen Sicherungspfad fest. Im aktuellen Projekt liegen die vorhandenen Skripte jedoch unter `.aistudio/backups/python/`, während `.aistudio/backups/scripts/` nicht existiert.
3. **Abgrenzung „keine neuen Dateien“ vs. Python-Hilfsskripte & `.aistudio/`-Berichte:**
   - `AGENTS.md` 4.1 (*„use only files that already exist“*) bezieht sich inhaltlich auf Frontend-Quellcode unter `src/`, sollte zur Vermeidung formaler Missverständnisse gegenüber `AI_STUDIO_PRESERVATION_RULES.md` (Erstellung von Berichten/Archiven in `.aistudio/berichte/` und temporären Python-Skripten nach Abschnitt 4) dort kurz abgegrenzt werden; außerdem sollte klargestellt sein, ob selbst erstellte temporäre Python-Skripte grundsätzlich zulässig bleiben oder ebenfalls der Ausnahmeregel unterliegen.
4. **UI-Umsetzung für GUI/HUD/Inventar (`.ts` vs. React):**
   - Für `src/main.tsx` ist die `.tsx`-Frage geregelt. Für die eigentliche Spiel-UI (Crosshair, Hotbar, `InventoryScreen`, Asset-Inspektor) bleibt fachlich noch zu bestätigen, ob sie rein über die vorhandenen TypeScript-Platzhalter (`Gui.ts`, `GuiGraphics.ts`, `Screen.ts`, `AbstractContainerScreen.ts` via DOM/Canvas) ohne React-JSX umgesetzt werden soll.
5. **Kleinere technische Restpunkte:**
   - `AGENTS.md` Abschnitt 11 (Z. 201) verweist weiterhin auf *„this changelog“* (gemeint ist `.aistudio/CHANGELOG.md`).
   - Im Container fehlt weiterhin `.git/`, sodass GitHub-Abgleich/Diff (`AGENTS.md` Abschnitt 2 & 7) lokal nur lesend über die API möglich ist (`neoforge.zip` liegt nur auf GitHub, `bun.lock` & das ältere `implementation_plan.md` im Artifact-Ordner nur lokal).
   - Im `.aistudio/`-Root existiert weiterhin eine `0`-Byte-Datei `7319271d-6d1f-4e96-8c98-9f649bfc6b8d`.

---

*Prüfbericht v2 ohne Änderungen an bestehenden Dateien erstellt. Bereit für Rückmeldung und Freigabe.*
