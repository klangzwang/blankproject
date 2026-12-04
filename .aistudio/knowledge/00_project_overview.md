# 00 — Projektüberblick

## Aktueller Projektstatus

Die aktive Entwicklung findet im Minecraft-Frontend unter `src/main/java/net/minecraft/` statt (TypeScript / Three.js). Die frühere separate React-Oberfläche unter `src/main/java/net/frontend/` ist überholt und wird nicht neu angelegt.

Das WitherUtils-Java-Mod-Projekt unter `src/main/java/geni/` bleibt Teil der langfristigen Projektvision. Die Java-Portierung des Frontends ist ausdrücklich zurückgestellt. Es gibt aktuell keine Änderungen oder Pläne in diesem Bereich; keine Java-Implementierung oder vorsorgliche Portierungsarchitektur beginnen, bis der Nutzer die Arbeit ausdrücklich wieder aufnimmt.

## Historisch dokumentierter WitherUtils-Kontext

- Projektname: **WitherUtils**.
- Mod-ID im dokumentierten Hauptmod-Einstieg: `witherutils`.
- Hauptklasse im Snapshot: `src/main/java/geni/witherutils/WitherUtils.java`.
- Zielkontext laut Nutzer: Minecraft **1.21.1** mit **NeoForge**.
- Der bereitgestellte Code-Snapshot enthält Java-Pakete unter `geni.witherapi`, `geni.withercore`, `geni.witherdata` und `geni.witherutils`.

Diese Angaben stammen aus dem bereitgestellten Snapshot und sind keine Bestätigung des aktuellen GitHub-Quellstands. Vor einer späteren Java-Aufnahme die echten Dateien, Module und Versionen im aktuellen Checkout prüfen.

## Historisch dokumentierte Modulverantwortung

| Bereich | Namespace | Verantwortung laut Snapshot |
|---|---|---|
| API | `geni.witherapi` | Schnittstellen und Verträge |
| Core | `geni.withercore` | wiederverwendbare Basisklassen, Registrierung, Menüs, Inventare, Netzwerk, Client- und Render-Infrastruktur |
| Datagen | `geni.witherdata` | Rezepte und Daten-/Ressourcen-Provider |
| Hauptmod | `geni.witherutils` | konkrete WitherUtils-Inhalte, Blöcke, Block Entities, Items, Screens und Client-Setup |

Die genaue Gradle-Multi-Project-Konfiguration und Abhängigkeitsrichtung müssen bei einer späteren Java-Aufnahme im echten Checkout geprüft werden. Aus Paketnamen allein keine Modulabhängigkeit ableiten.

## Wissensbasis

Die Dateien `source_references/IMPLEMENTATION-PLAN.original.md`, `source_references/EXAMPLES.original.md`, `knowledge/wither_core_inventory.md` und die Java-Workflows bleiben erhalten. Sie dienen als historische/fachliche Referenz für später. Der Live-Code bleibt immer maßgeblich.
