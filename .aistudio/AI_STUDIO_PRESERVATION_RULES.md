# AI Studio – Regeln zur Datensicherung und zum Erhalt wichtiger Dateien

**Status:** Verbindliche Projektregel  
**Geltungsbereich:** Alle Arbeitsmodi und Aufgaben in diesem Projekt, insbesondere PLAN-Modus, Implementierung, Analyse, Recherche, Tests und Aufräumarbeiten.

Diese Datei ergänzt `.aistudio/AGENTS.md`. Sie regelt verbindlich die Sicherungs-, Archivierungs- und Aufbewahrungsorte. `.aistudio/AGENTS.md` regelt Projektarchitektur und Implementierungsgrenzen. Bei Konflikten über Sicherungspfade und Dateiaufbewahrung hat diese Datei Vorrang; bei Konflikten über Architektur und Implementierungsumfang hat `AGENTS.md` Vorrang. In jedem Fall gilt: **Wichtige Daten dürfen nicht stillschweigend verloren gehen. Im Zweifel zuerst sichern und anschließend nachfragen.**

## 1. Grundregel: Vor Änderungen sichern

AI Studio darf wichtige Projektinformationen, Arbeitsdateien und Hilfsskripte nicht kommentarlos überschreiben, löschen, verschieben oder durch neu erzeugte Dateien ersetzen.

Vor einer solchen Aktion gilt:

1. Betroffene Datei und ihren Zweck feststellen.
2. Prüfen, ob sie bereits dauerhaft und nachvollziehbar gesichert ist.
3. Wenn nicht, zuerst eine datierte Sicherung unter `.aistudio/` anlegen.
4. Sicherung auf Vorhandensein und Lesbarkeit prüfen.
5. Erst danach die geplante Änderung durchführen.
6. Im Abschlussbericht den ursprünglichen Pfad, den Sicherungspfad und die vorgenommene Änderung nennen.

Eine Sicherung muss eine eigenständige Kopie sein. Ein bloßes Umbenennen oder Verschieben der einzigen vorhandenen Datei ist keine ausreichende Sicherung.

## 2. Artifact-Arbeitsbereich ist kein Archiv

AI Studio verwendet unter anderem diesen Artifact-Arbeitsbereich:

`.aistudio/artifacts/brain/7319271d-6d1f-4e96-8c98-9f649bfc6b8d/`

Dateien in diesem Verzeichnis können bei neuen PLAN-Durchläufen bzw. bei der erneuten Erstellung eines Artifacts überschrieben werden.

Daher gilt:

- Diesen Ordner als veränderlichen Arbeitsbereich behandeln, nicht als dauerhaftes Archiv.
- Keine wichtige Information ausschließlich dort aufbewahren.
- Vor einem neuen PLAN-Durchlauf prüfen, welche vorhandenen Dateien wichtige oder noch benötigte Inhalte enthalten.
- Solche Inhalte vor dem Überschreiben in einen dauerhaften `.aistudio/`-Ordner kopieren.
- Die Sicherung darf nicht wieder im Artifact-Arbeitsbereich liegen.
- Nicht davon ausgehen, dass eine Datei sicher ist, nur weil sie bereits in einem früheren Artifact enthalten war.

## 3. `implementations_plan.md` dauerhaft versionieren

Der in dieser Datei verwendete kanonische Dateiname lautet `implementations_plan.md` (mit „s“ nach „implementation“). Da ältere Arbeitsstände abweichend `implementation_plan.md` heißen können, muss AI Studio vor jeder Aktion den tatsächlichen Dateinamen im aktuellen Repository prüfen. Niemals allein aufgrund dieser Richtlinie eine Datei umbenennen oder eine zweite aktive Plan-Datei erzeugen.

`implementations_plan.md` ist eine wichtige Projektdatei. Sie darf nicht ohne vorherige Sicherung überschrieben oder gelöscht werden.

Vor jeder Neuerstellung oder wesentlichen Überarbeitung:

1. Aktuellen Inhalt vollständig lesen.
2. Eine unveränderte Kopie in `.aistudio/berichte/` ablegen.
3. Einen eindeutigen, datierten Dateinamen verwenden, zum Beispiel:

   `implementations_plan_2026-12-04_16-30.md`

4. Prüfen, dass die Archivkopie vollständig vorhanden ist.
5. Erst danach `implementations_plan.md` bearbeiten oder neu erzeugen.

Die Archivkopie ist zusätzlich zur aktiven Arbeitsdatei aufzubewahren. Vorhandene Archivversionen dürfen niemals überschrieben werden. Wenn der Zielname bereits existiert, einen neuen Zeitstempel bzw. eine zusätzliche Versionsnummer verwenden.

Nach Abschluss eines PLAN-Durchlaufs soll die fertige Planversion ebenfalls in `.aistudio/berichte/` abgelegt werden, sofern sie nicht bereits eindeutig und vollständig archiviert wurde.

## 4. Python-Skripte und andere Hilfsprogramme sichern

AI Studio kann eigene Python-Skripte und weitere Hilfsdateien erstellen und im Hintergrund ausführen. Auch wenn diese Skripte nur vorübergehend verwendet werden, können sie für die Nachvollziehbarkeit und Wiederholung eines Arbeitsschritts wichtig sein.

Deshalb gilt:

- Vor dem Löschen eines selbst erstellten oder projektbezogenen Skripts eine Kopie sichern.
- Vor einer wesentlichen Änderung, die den bisherigen Skriptinhalt ersetzt, ebenfalls eine Kopie sichern.
- Sicherungen unter `.aistudio/backups/scripts/` ablegen.
- Die ursprüngliche Ordnerstruktur soweit sinnvoll erhalten.
- Dateinamen mit Zeitstempel oder Versionsnummer ergänzen, damit keine ältere Sicherung überschrieben wird.
- Im Bericht kurz festhalten, wofür das Skript verwendet wurde und zu welchem Arbeitsschritt es gehört.

Ein temporäres Skript darf erst gelöscht werden, wenn seine Sicherung geprüft wurde. Skripte, die für reproduzierbare Builds, Analysen, Konvertierungen oder Tests benötigt werden, sollen nicht als temporär behandelt werden, solange ihr Zweck nicht geklärt ist.

## 5. Weitere wichtige Dateien und Arbeitsergebnisse

Die Sicherungsregel gilt nicht nur für die oben genannten Beispiele. Sie gilt insbesondere auch für:

- Analyse- und Bestandsberichte
- Architektur- und Implementierungspläne
- Rechercheergebnisse und technische Notizen
- Testskripte, Testdaten und Auswertungen
- Konfigurationsdateien und projektspezifische Anweisungen
- manuell erstellte oder überarbeitete Wissensdokumente
- Ergebnisse, die später für die Reproduktion eines Arbeitsschritts benötigt werden

Vor dem Ersetzen einer solchen Datei muss geprüft werden, ob ihr bisheriger Inhalt noch relevant ist. Relevante Versionen werden archiviert, nicht überschrieben.

## 6. Verbindlicher Ablageort für Berichte und Versionen

Dauerhafte Berichte und archivierte Planstände gehören – sofern kein anderer Projektpfad ausdrücklich vereinbart wurde – nach:

`.aistudio/berichte/`

Dort sollen aussagekräftige, eindeutige Dateinamen verwendet werden. Beispiele:

- `projekt_bestandsaufnahme_2026-12-04.md`
- `implementations_plan_2026-12-04_16-30.md`
- `analyse_rendering_v2_2026-12-04.md`

Sicherungen von Skripten gehören nach:

`.aistudio/backups/scripts/`

Weitere Sicherungen können passend nach `.aistudio/backups/` eingeordnet werden. Archivierte Dateien dürfen nicht durch spätere Durchläufe ersetzt werden.

## 7. PLAN-Modus: besondere Vorsicht

Diese Regel gilt unabhängig davon, ob AI Studio im PLAN-Modus eine Datei im Artifact-Arbeitsbereich neu generiert. Der dauerhafte Archivort für frühere und fertige Planversionen ist `.aistudio/berichte/`; `.aistudio/backups/plan/` ist hierfür nicht zu verwenden, sofern der Benutzer diese Richtlinie nicht ausdrücklich ändert.

Vor jedem PLAN-Durchlauf:

1. Bestehende Artifact-Dateien und wichtige Arbeitsdateien prüfen.
2. Vorhandene `implementations_plan.md` sichern.
3. Relevante Python-Skripte und sonstige Hilfsdateien sichern, falls sie im Zuge des Durchlaufs verändert oder entfernt werden könnten.
4. Sicherstellen, dass die Sicherungen außerhalb des Artifact-Arbeitsbereichs liegen.
5. Erst dann den Plan erstellen oder aktualisieren.

Nach dem PLAN-Durchlauf:

1. Den finalen Plan als dauerhafte Datei unter `.aistudio/berichte/` archivieren.
2. Prüfen, dass die aktive Arbeitsdatei und die Archivkopie vorhanden und lesbar sind.
3. Im Ergebnis ausdrücklich nennen, welche Dateien neu erstellt, geändert, archiviert oder gelöscht wurden.
4. Nicht benötigte Dateien nur löschen, wenn ihre Bedeutung geklärt und eine gegebenenfalls erforderliche Sicherung geprüft wurde.

## 8. Keine eigenmächtige Bereinigung

AI Studio darf nicht eigenständig:

- vermeintlich alte oder überflüssige Sicherungen löschen,
- frühere Berichte oder Planversionen zusammenfassen und anschließend entfernen,
- Dateien nur wegen ähnlicher Namen als Duplikate einstufen,
- den Inhalt dieser Regeldatei ohne ausdrückliche Freigabe grundlegend ändern,
- wichtige Dateien aus `.aistudio/` entfernen, nur weil sie nicht unmittelbar zum aktuellen Arbeitsschritt gehören.

Wenn Speicherplatz, Dateistruktur oder widersprüchliche Versionen ein Problem darstellen, zuerst einen Vorschlag machen und auf Freigabe warten.

## 9. Transparenz im Abschlussbericht

Jeder Arbeitsschritt, bei dem Dateien verändert, ersetzt, verschoben oder gelöscht wurden, muss nachvollziehbar dokumentiert werden.

Mindestens angeben:

- betroffene Datei und ursprünglicher Pfad,
- ausgeführte Aktion,
- Sicherungspfad, falls eine Sicherung angelegt wurde,
- Ergebnis der Sicherungsprüfung,
- noch offene Risiken oder nicht gesicherte Dateien.

**Wichtig:** Behaupte niemals, eine Datei gesichert zu haben, wenn die Kopie nicht tatsächlich erstellt und geprüft wurde.

---

## Kurzer Hinweis für neue Aufgaben

Vor jeder Aufgabe, insbesondere vor einem PLAN-Durchlauf, sowohl diese Datei als auch `.aistudio/AGENTS.md` vollständig lesen und ihre jeweils zuständigen Regeln verbindlich anwenden. Wichtige Dateien zuerst sichern, erst danach ändern oder löschen. Dauerhafte Berichte und Planversionen unter `.aistudio/berichte/` ablegen – niemals ausschließlich im Artifact-Arbeitsbereich.
