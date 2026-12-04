# Lösungsplan: Regelbereinigung, Altpfad-Abbau und Technischer Reparaturpfad

Dieser Plan löst sämtliche verbleibenden Widersprüche zwischen den Agentenregeln, den Sicherungsvorschriften und den verlinkten Backup-Unterdokumenten auf und definiert gleichzeitig den konkreten technischen Reparaturpfad für TypeScript-Build, Einstiegspunkt und reine TypeScript-GUI im aktiven Minecraft-Frontend. Alle Änderungen an Dokumenten, Altordnern und Quellcode-Modulen erfolgen erst nach deiner ausdrücklichen Freigabe (`Proceed`).

---

## User Review & Critical Decisions

> [!IMPORTANT]
> **Bestätigte Richtungsentscheidungen (Phase 1):** Alle vier Kernfragen aus der Klärungsrunde sind verbindlich festgelegt. Mit Freigabe dieses Plans werden sowohl die Bereinigung der `.aistudio`-Regelbasis und Altordner als auch die In-Place-Reparatur der TypeScript-Baustellen nach dieser Spezifikation umgesetzt.

- **Bestätigte Entscheidung 1 — Gesamtzuschnitt:** Der Lösungsplan umfasst gleichermaßen die Harmonisierung der Regeln und Unterdokumente, die Bereinigung obsoleter Altpfade sowie den technischen Reparaturpfad für Kompilierung, Startkette und Oberfläche.
- **Bestätigte Entscheidung 2 — Plan-Backup-Bereinigung:** Die beiden verlinkten Backup-Unterdokumente werden verbindlich auf das zentrale Berichtsarchiv umgestellt; der widersprüchliche Plan-Altordner samt seiner veralteten Hinweisdatei wird nach Absicherung entfernt.
- **Bestätigte Entscheidung 3 — UI-Architektur:** HUD, Inventar und Spielbildschirme werden künftig vollständig in reinem TypeScript über DOM und Canvas innerhalb der bestehenden GUI-Platzhalter umgesetzt – ohne React-Komponenten und ohne Änderung installierter Paketabhängigkeiten.
- **Bestätigte Entscheidung 4 — Formale Restpunkte:** Die Abgrenzung zwischen Quellcode-Dateiverbot und Berichts-/Skript-Sicherung sowie der Changelog-Verweis werden in den Hauptregeln präzisiert; der inzwischen geleerte Python-Altordner und die verwaiste Nullbyte-Kennungsdatei werden entfernt.

> [!NOTE]
> **Umgebungshinweis zu Git und lokalen Abweichungen:** Da im Container kein lokaler Git-Verlauf vorhanden ist, bleiben Repository-Abgleiche mit GitHub lesend über die Web-API organisiert. Lokale Besonderheiten wie die Lock-Datei oder ein im Remote-Stand enthaltenes NeoForge-Archiv werden während der Umsetzung nicht eigenmächtig überschrieben oder gelöscht.

---

## 1. Overview & Core Concept

- **Was diese Lösung erreicht:** Sie schließt die letzte Lücke zwischen den bereits harmonisierten Hauptregelwerken und den noch widersprüchlichen Wissens- und Workflow-Unterdokumenten, beseitigt historische Ordner-Altlasten ohne Datenverlust und stellt einen fehlerfrei kompilierenden, startfähigen Zustand für das aktive Minecraft-Frontend her.
- **Zielgruppe & Arbeitsmodell:** Der Plan koordiniert die Zusammenarbeit zwischen Architekturvorgabe (ChatGPT), Ausführung im Repository (AI Studio) und Projektfreigabe durch den Eigentümer – mit eindeutiger Trennung zwischen aktivem Frontend und dauerhaft zurückgestelltem Java-Mod-Bereich.
- **Zentraler Mehrwert:** Künftige Arbeitsschritte treffen auf ein widerspruchsfreies Regelwerk, saubere Ablagepfade, null TypeScript-Fehler und eine klare GUI-Strategie ohne versteckte Architekturkonflikte.

---

## 2. User Experience & Visual Design

Da bei diesem Vorhaben zunächst Regelkonsistenz, sichere Startbarkeit und die Vorbereitung der reinen TypeScript-Oberfläche im Vordergrund stehen, definiert der Plan zwei klar getrennte Erlebnis-Ebenen: die Prüf- und Dokumentationsklarheit im Workspace sowie das Zielverhalten der künftigen Spiel-Oberfläche.

### Ablauf von Nullzustand bis spielbarem Frontend

1. **Sicherer Ausgangszustand (Startphase):** Beim Laden der Anwendung stellt die HTML-Basis den dunklen Vollbild-Container bereit (`#0d1017`), initialisiert das Browser-Bootstrap-Modul und startet ohne Zwischenseite die bestehende Minecraft-Laufzeit mitsamt Asset-Auflösung und Three.js-Szene.
2. **Aktives HUD & Interaktion:** Über dem 3D-Canvas legt die reine TypeScript-GUI-Schicht ein Fadenkreuz, eine 9-Slot-Hotbar mit den bereits gerenderten Block-Vorschaubildern und Statusanzeigen; Tasten- und Mausereignisse steuern Auswahl, Bewegung und Weltinteraktion verzögerungsfrei.
3. **Menü- und Inventarzustände:** Das Öffnen von Inventar oder Systembildschirmen blendet einen modularen Overlay-Screen ein, synchronisiert Spieler- und Slot-Zustand direkt über bestehende Daten-Snapshots und schließt bei Rückkehr sauber zurück in den Weltfokus.

### Visuelle Leitlinien für die künftige TypeScript-Oberfläche

- **Gestaltungsrichtung:** Utilitaristisch, kontraststark und technisch-präzise im Stil moderner Minecraft-Werkzeuge statt überladener Web-App-Karten.
- **Farbrollen & Atmosphäre:** Dunkler Schiefer-Hintergrund (`--background` analog `#0d1017`), leicht abgesetzte HUD-Flächen mit feinen Rahmen, warmes Bernstein (`--primary` / `#f59e0b`) für aktive Slot-Markierungen und Fokusrahmen sowie klare Zustandsfarben für Warn- und Asset-Fehlerhinweise.
- **Typografie & Dichte:** Bereits eingebundene Schriftfamilien (`Chakra Petch` für HUD-Titel, `Plus Jakarta Sans` für kompakte Beschriftungen, `JetBrains Mono` für Koordinaten, FPS und Asset-Kennungen) werden direkt per CSS-Klassen genutzt; Raster-Grafiken und Pixel-Font-Renderer behalten scharfe Pixelkanten.
- **Zustands- und Fehlerrückmeldung:** Fehlende Ressourcen oder ungültige Blockstates werden nicht still verschluckt, sondern über eindeutige Lade-, Leer- und Fehlerhinweise sichtbar gemacht.

---

## 3. Key Product Decisions & Trade-Offs

- **Entscheidung 1 — Einheitlicher Plan- und Berichtsarchivpfad**
  - *Gewählter Ansatz:* Umstellung der beiden veralteten Backup-Unterdokumente auf den Berichtsordner und vollständige Entfernung des alten Plan-Backup-Ordners nach Prüfung seines Inhalts.
  - *Begründung:* Beseitigt den direkten Widerspruch in Abschnitt 12 der Agentenregeln und verhindert, dass ein KI-Durchlauf je nach Einstiegsdokument unterschiedliche Sicherungsziele wählt.
  - *Verworfene Alternativen:* Markierung des Altordners als „veraltet“ bei parallelem Fortbestand hätte die Mehrdeutigkeit im Verzeichnisbaum unnötig erhalten.

- **Entscheidung 2 — Saubere Abgrenzung von Quellcode-Verbot und `.aistudio`-Verwaltung**
  - *Gewählter Ansatz:* Präzisierung der Regel zur ausschließlichen Nutzung bestehender Dateien auf produktiven Quellcode (mit der bekannten Bootstrap-Ausnahme), während Berichte, Plan-Archive und temporäre Skriptsicherungen im `.aistudio`-Bereich explizit zulässig bleiben.
  - *Begründung:* Hebt den formalen Spannungszustand zwischen strenger In-Place-Entwicklung und verpflichtender Versionierung/Skriptsicherung nachvollziehbar auf.
  - *Verworfene Alternativen:* Stillschweigende Duldung ohne Textanpassung würde bei künftigen Regelprüfungen erneut als Widerspruch gemeldet.

- **Entscheidung 3 — Reine TypeScript-GUI statt React-Wiederaufbau**
  - *Gewählter Ansatz:* Nutzung der vorhandenen GUI-, Graphics-, Screen- und ContainerScreen-Platzhalter mit direkter DOM-/Canvas-Manipulation in reinem TypeScript, während vorhandene React-Pakete unberührt bleiben.
  - *Begründung:* Entspricht vollständig dem Wegfall der alten React-Frontend-Schicht, nutzt die bereits existierende Snapshot-, Font- und Thumbnail-Infrastruktur direkt aus und vermeidet unnötige Paket- oder Konfigurationsrisiken.
  - *Verworfene Alternativen:* Aufbau einer JSX-Komponentenschicht über den Einstiegspunkt oder vorschnelles Entfernen von Abhängigkeiten hätte gegen den bestätigten Architekturfokus verstoßen.

- **Entscheidung 4 — In-Place-Reparatur der Typisierungs- und Startkette vor UI-Ausbau**
  - *Gewählter Ansatz:* Zuerst Schließung der neun fehlenden Exporte in den leeren Spieler- und Inventar-Platzhaltern sowie Verdrahtung von Browser-Bootstrap und Minecraft-Startklasse, erst danach schrittweiser Ausbau von HUD und Screens.
  - *Begründung:* Solange die Typprüfung scheitert und kein Startskript existiert, ist das Projekt weder bau- noch lauffähig; jede UI-Arbeit würde auf gebrochenen Grundlagen aufbauen.
  - *Verworfene Alternativen:* Vorzeitiger UI-Bau oder Hilfsklassen in neuen Dateien hätten die Typisierungsfehler verschleppt und gegen die In-Place-Regel verstoßen.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Gesamtsystem & Lösungsarchitektur

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                Phase A: Regelwerk & .aistudio-Bereinigung                 │
│                                                                           │
│  Agentenvertrag (§4.1, §11, §12) ──▶ Backup-Protokolle auf Berichtsarchiv │
│        │                                      │                           │
│        ▼                                      ▼                           │
│  Einheitlicher Archivpfad ──▶ Altordner & leere Relikte sicher entfernen  │
└───────────────────────────────────────┬───────────────────────────────────┘
                                        │ saubere Arbeitsgrundlage
                                        ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                Phase B: Reparatur der Laufzeit- & Typ-Kette               │
│                                                                           │
│  HTML-Dokument ──▶ Browser-Bootstrap (.tsx) ──▶ Minecraft-Startklasse     │
│                                                       │                   │
│                                                       ▼                   │
│  Spieler- & Inventar-Platzhalter ◀──── Laufzeitkern, Renderer & Menüs     │
│  (fehlende Verträge in place)          (0 TypeScript-Fehler als Ziel)     │
└───────────────────────────────────────┬───────────────────────────────────┘
                                        │ lauffähiger Kern
                                        ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                Phase C: Reine TypeScript-UI (DOM & Canvas)                │
│                                                                           │
│  Snapshot-Strom & Font-/Thumbnail-Pipeline                                │
│        │                                                                  │
│        ├──▶ HUD-Ebene (Fadenkreuz, Hotbar, Status)                        │
│        └──▶ Screen-Ebene (Inventar- & Container-Overlays)                 │
└───────────────────────────────────────────────────────────────────────────┘
```

### Datenmodell & Zustandsabgrenzung

- **Regel- und Archivierungszustand:** Zwei gleichrangige Leitdokumente mit klarer Domänengrenze (Architektur vs. Datensicherung), flankiert von einheitlich auf den Berichtsordner verweisenden Protokollen und lückenloser Versionsarchivierung ohne Überschreiben älterer Stände.
- **Laufzeit- und Kernzustand:** Zentraler Spielzustand aus Welt, Spieler und 36-Slot-Inventar mit sauber definierten TypeScript-Klassen und Interfaces direkt in den bestehenden Platzhaltern – strikt getrennt vom zurückgestellten Java-Mod-Bereich.
- **Präsentationszustand:** Zustandslose oder snapshot-getriebene DOM-/Canvas-Darstellung über die bestehenden GUI- und Screen-Abstraktionen, gespeist aus der bereits vorhandenen Three.js- und Asset-Pipeline.

### Arbeitspakete & Zustandsübergänge

1. **Regel- und Dokumentationsharmonie umsetzen**
   - Backup-Wissensdokument und Backup-Workflow auf den verbindlichen Berichtsarchivpfad umstellen (zeitgestempelte Namen, Kollisionsschutz, Prüfpflicht vor dem Überschreiben).
   - In den Agentenregeln Abschnitt 4.1 sauber zwischen Quellcode-Neuanlageverbot und zulässigen Sicherungs-/Berichtsarbeiten abgrenzen sowie in Abschnitt 11 den Verweis präzisieren.
   - Paketmanifest und System-Changelog anschließend proportional aktualisieren, ohne historische Einträge zu verändern.
2. **Veraltete Altpfade kontrolliert entfernen**
   - Verifizieren, dass sich die gesicherten Python-Skripte und Beschreibungsdateien vollständig und lesbar im Zielordner für Skript-Sicherungen befinden.
   - Den nunmehr leeren Python-Altordner, den widersprüchlichen Plan-Altordner samt Hinweisdatei (nach Sicherung, sofern noch nicht im Berichtsarchiv dokumentiert) sowie die verwaiste Nullbyte-Kennungsdatei entfernen.
3. **TypeScript-Build-Fehler in der Basis-Domäne beheben**
   - Alle aktuell von Laufzeit, Renderer und Menüsystem konsumierten Typen, Eigenschaften und Methoden direkt in den vorhandenen Spieler- und Inventar-Platzhaltern vervollständigen (inklusive Inventar-Slots, aktive Hotbar-Auswahl, Hand-Item, Positions-/Rotationsbezüge und Interaktionsmethoden).
   - Anschließend prüfen, dass die TypeScript-Prüfung ohne Fehler abschließt und kein Ausweichmodul angelegt wurde.
4. **Browser-Startkette und reine TypeScript-GUI vorbereiten**
   - Die vorhandene Minecraft-Startklasse in-place vervollständigen, den erlaubten Browser-Einstiegspunkt als schlanken Bootstrap anlegen und im HTML-Dokument verdrahten.
   - HUD-, Grafik-, Screen- und ContainerScreen-Platzhalter schrittweise an die bestehende Snapshot-, Font- und Offscreen-Thumbnail-Ausgabe anbinden, rein über TypeScript, DOM und Canvas.

### Abnahmekriterien vor Abschluss der späteren Ausführung

- [ ] **Regelkonformität:** Alle Verweise in Hauptregeln, Wissensbasis und Workflows nennen denselben Plan-Archivort und Skript-Sicherungsort ohne interne Widersprüche.
- [ ] **Bereinigung:** Weder ein leerer Python-Altordner noch ein alter Plan-Backup-Ordner oder eine verwaiste Nullbyte-Datei verbleiben im `.aistudio`-Verzeichnis; alle historischen Berichte und gesicherten Skripte bleiben vollständig lesbar.
- [ ] **Build-Stabilität:** TypeScript-Prüfung und Production-Build laufen nach der Reparatur von Spieler-, Inventar- und Startmodulen fehlerfrei durch.
- [ ] **Architekturgrenze:** Keine neuen Quellcode-Dateien außerhalb der erlaubten Bootstrap-Ausnahme, keine neue React-Schicht und keinerlei Änderungen am zurückgestellten Java-Mod-Bereich.
