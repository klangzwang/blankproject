# Projekt-Bestandsaufnahme (`klangzwang/blankproject`)

**Erstellungsdatum:** 2026-12-04  
**Untersuchtes Repository:** `https://github.com/klangzwang/blankproject` (Branch `main`)  
**Abgeglichener GitHub-Commit:** `59f5b5812fa0f241f31da57f644c83c1af9df2e7` (`2026-12-04T15:21:55Z`, Author: `helgenius` / `klangzwang`, Commit-Nachricht: `Create AI_STUDIO_PRESERVATION_RULES.md`)  
**Status dieser Arbeit:** Reine Analyse- und Bestandsaufnahme (keine Code-, Config-, Struktur- oder Wissensbasis-Änderungen durchgeführt).

---

## Kennzeichnungslegende

- **BESTÄTIGT:** Direkt im aktuellen lokalen Workspace, in Konfigurations-/Quellcodedateien oder über die GitHub-API auf `main` nachgewiesen.
- **DOKUMENTIERT:** In der `.aistudio`-Wissensbasis beschrieben, aber im aktuellen Quellcode nicht vorhanden oder abweichend.
- **UNGEKLÄRT:** Anhand des aktuellen Checkouts und der verfügbaren Metadaten nicht eindeutig feststellbar.
- **EMPFEHLUNG:** Technischer Vorschlag für das weitere Vorgehen (wartet auf ausdrückliche Freigabe).

---

## A. Projektübersicht

### A.1 Aktueller technischer Stand

- **BESTÄTIGT:** Das Repository ist ein hybrides Projektgerüst aus einer aktiven TypeScript/Three.js-Codebasis unter `src/main/java/net/minecraft/`, einem vollständigen Vanilla-Ressourcen-Ausschnitt unter `src/main/resources/assets/minecraft/` sowie einem zurückgestellten Java/NeoForge-Teilbestand (`geni.witherapi` und `geni.withercore`) unter `src/main/java/geni/`.
- **BESTÄTIGT:** Der lokale Workspace enthält **5.607 Dateien** unter `src/` und **5.707 Dateien (Blobs)** insgesamt (ohne `node_modules/`). Der GitHub-Stand `main` (`59f5b58`) umfasst **5.705 Blobs** (Tree-SHA `83628043b18a1a75e72be9fe6d74e3c636cf5d9e`).
- **BESTÄTIGT:** Trotz vorhandener Kernmodule unter `src/main/java/net/minecraft/` ist das Web-Frontend aktuell **nicht kompilierbar und nicht startbar**: `npx tsc --noEmit` bricht mit **9 TypeScript-Fehlern** ab, und `index.html` bindet derzeit kein JavaScript/TypeScript-Modul ein.

### A.2 Verwendete Technologien und Konfigurationen

- **BESTÄTIGT (Frontend / Build-Toolchain aus `package.json`, `tsconfig.json`, `vite.config.ts`):**
  - `typescript` `^7.0.2` (Typecheck via `"lint": "tsc --noEmit"`), `target: ES2022`, `module: ESNext`, `moduleResolution: bundler`, `noEmit: true`, `allowImportingTsExtensions: true`.
  - `vite` `^8.3.0` (`"dev": "vite --port=3000 --host=0.0.0.0"`, `"build": "vite build"`, `"preview": "vite preview"`), benutzerdefiniertes Vite-Plugin `minecraftAssetsPlugin` in `vite.config.ts`.
  - `three` `^0.186.1` und `@types/three` `^0.186.0` (inkl. `OrbitControls` und `RoomEnvironment`).
  - Tailwind CSS v4 (`tailwindcss` `^4.3.3`, `@tailwindcss/vite` `^4.3.3`, `autoprefixer` `^10.4.21`).
  - Zusätzlich in `package.json` installiert, aktuell aber **nirgends in `src/` importiert**: `react` `^19.0.1`, `react-dom` `^19.0.1`, `@vitejs/plugin-react` `^6.1.1` (noch in `vite.config.ts` aktiv), `lucide-react` `^0.546.0`, `motion` `^12.23.24`, `zustand` `^5.0.15`, `@google/genai` `^2.4.0`, `express` `^4.21.2`, `dotenv` `^17.2.3`, `tsx` `^4.21.0`.
- **BESTÄTIGT (Zurückgestellter Java-/NeoForge-Stack aus `build.gradle`, `gradle.properties`, `settings.gradle`):**
  - Java 21 Toolchain, NeoForge Gradle (`net.neoforged.gradle.userdev` `7.1.38`), Minecraft `1.21.1`, NeoForge `21.1.241`, Parchment `2024.11.17`, Gradle Wrapper (`gradle/wrapper/`).
  - Mod-Metadaten: `mod_id=witherutils`, `mod_name=WitherUtils`, `mod_version=2.0.1`, `mod_group_id=geni`, Dependencies: `athena-ctm:4.0.6`, `geckolib-neoforge-1.21.1:4.9.5`, `webp-imageio:0.1.6`, `jei-1.21.1-neoforge:19.21.0.246`.

### A.3 Aktive vs. zurückgestellte vs. überholte Entwicklungsbereiche

| Bereich | Pfad | Status (`.aistudio` + Vorgabe) | Tatsächlicher Repository-Befund |
|---|---|---|---|
| **Minecraft-Frontend / -Abstraktion** | `src/main/java/net/minecraft/` | **AKTIV** (verbindlich) | **BESTÄTIGT:** Enthält 4.848 `.ts`-Dateien, davon **42** mit echtem Code und **4.806** Kommentar-/Leer-Platzhalter. |
| **WitherUtils Java-Mod** | `src/main/java/geni/` | **ZURÜCKGESTELLT / ZUKUNFT** | **BESTÄTIGT:** `witherapi` (23 `.java`) und `withercore` (227 `.java`) vorhanden; `witherutils` & `witherdata` nur `empty.txt`. |
| **Separates React-Frontend** | `src/main/java/net/frontend/` | **ÜBERHOLT / NICHT MEHR AKTIV** | **BESTÄTIGT:** Verzeichnis und Dateien existieren nicht mehr; `0` `.tsx`-Dateien im gesamten Repo. |
| **NeoForge Web-Shim / Loader** | `src/main/java/net/neoforged/` | **NICHT DOKUMENTIERT** | **BESTÄTIGT:** Lokal nicht vorhanden; auf GitHub `main` existiert nur `src/main/java/net/neoforged/neoforge/neoforge.zip`. |

---

## B. Projektstruktur

### B.1 Root-Verzeichnis

- **BESTÄTIGT:**
  - Web-/Node-Konfiguration: `package.json`, `bun.lock` (nur lokal), `tsconfig.json`, `vite.config.ts`, `index.html`, `metadata.json`, `.env.example`.
  - Gradle-/Java-Konfiguration: `build.gradle`, `gradle.properties`, `settings.gradle`, `gradlew`, `gradlew.bat`, `gradle/wrapper/gradle-wrapper.jar`, `gradle/wrapper/gradle-wrapper.properties`.
  - Projektsteuerung & Dokumentation: `.aistudio/` (Version 4 + Sicherungsregeln + Python-Backup-Skripte + lokaler Artifact-Arbeitsbereich).
  - Lokale Git-Metadaten: `.git/` ist im Container-Workspace **nicht vorhanden** (`git status` meldet `fatal: not a git repository`).

### B.2 `.aistudio/`-Struktur

- **BESTÄTIGT:**
  - Zentrale Steuerdateien: `AGENTS.md` (14.694 B), `PROJECT_STATUS.md` (2.745 B), `AI_STUDIO_PRESERVATION_RULES.md` (8.172 B), `AI_STUDIO_INITIALIZATION_PROMPT.md` (1.826 B), `README.md`, `CHANGELOG.md`, `INSTALL-REPLACE.md`, `PACKAGE_CONTENTS.md`.
  - `knowledge/` (27 Dateien inkl. `README.md`), `workflows/` (19 Dateien), `examples/` (11 Dateien), `templates/` (8 Dateien), `source_references/` (2 Originaldateien), `brain/` (`README.md`).
  - `backups/plan/` (`README.md`) und `backups/python/` (`entititty.py`, `rename.py`, `descriptions.txt`).
  - `artifacts/brain/7319271d-6d1f-4e96-8c98-9f649bfc6b8d/` (enthält lokal `implementation_plan.md` [7.817 B] und `implementation_plan.md.metadata.json` [284 B]; zusätzlich liegt eine 0-Byte-Datei `.aistudio/7319271d-6d1f-4e96-8c98-9f649bfc6b8d` im `.aistudio`-Root).
  - **BESTÄTIGT (Abgleich `git` vs. lokal):** Bis auf `bun.lock`, die beiden lokalen Dateien in `.aistudio/artifacts/brain/7319271d-6d1f-4e96-8c98-9f649bfc6b8d/` und die auf GitHub liegende Datei `src/main/java/net/neoforged/neoforge/neoforge.zip` ist der lokale Bestand deckungsgleich mit GitHub `main` (`59f5b58`).

### B.3 `src/main/java/net/minecraft/` (Aktiver Entwicklungsbereich)

- **BESTÄTIGT:** Insgesamt **4.848 `.ts`-Dateien** (keine `.tsx`, keine `.java`-Dateien) in Java-Paketstruktur (`advancements`, `client`, `commands`, `core`, `data`, `gametest`, `locale`, `nbt`, `network`, `obfuscate`, `realms`, `recipebook`, `references`, `resources`, `server`, `sounds`, `stats`, `tags`, `util`, `world`, plus Root-Typen wie `SharedConstants.ts`, `Util.ts`, `WorldVersion.ts`).
- **BESTÄTIGT (Reale Codeverteilung innerhalb der 4.848 `.ts`-Dateien):**
  - **42 Dateien** mit ausführbarem TypeScript-/Typcode.
  - **635 Dateien** mit exakt einer einzeiligen Kommentarbeschreibung (`// <Klassenname>: ...`), passend zum Skript `.aistudio/backups/python/entititty.py` in Kombination mit `descriptions.txt` und `rename.py`.
  - **4.171 Dateien** mit `0` Bytes Dateigröße (reine Dateinamen-/Paket-Platzhalter).

### B.4 `src/main/java/geni/` (Zurückgestellter Java-Mod-Bereich)

- **BESTÄTIGT (254 Dateien gesamt: 250 `.java`, 4 `empty.txt`):**
  - `geni/witherapi/`: **23 `.java`-Dateien** (`block/`, `block/entity/`, `client/`, `client/gui/`, `item/`, `providers/`, `soulbank/`, `tags/WitherTags.java`) + 1 `empty.txt`.
  - `geni/withercore/`: **227 `.java`-Dateien** (`client/`: 51, `common/`: 154, `init/`: 14 `WUT*`-Klassen, `math/`: 5, `mixin/`: 3).
  - `geni/witherdata/`: nur 1 `empty.txt` (keine Java-Klassen).
  - `geni/witherutils/`: nur 2 `empty.txt` unter `client/` und `common/` (keine Java-Klassen).

### B.5 `src/main/resources/` (Assets)

- **BESTÄTIGT (505 Dateien gesamt):**
  - `assets/minecraft/` (**504 Dateien**):
    - `blockstates/`: 11 JSONs (`bedrock`, `clay`, `cobblestone`, `dirt`, `farmland`, `glass`, `grass_block`, `gravel`, `oak_log`, `oak_planks`, `obsidian`).
    - `models/`: 36 JSONs (23 unter `models/block/`, 13 unter `models/item/` — überwiegend `iron_*`).
    - `textures/`: 133 PNGs (16 `block`, 5 `font`, 96 `gui`, 13 `item`, 3 `misc`).
    - `font/`: 7 JSONs (`default.json`, `include/default.json`, etc.).
    - `shaders/`: 200 Dateien (64 `.fsh`, 61 `.vsh`, 4 `.glsl`, 71 `.json`).
    - `atlases/`: 14 JSONs; `particles/`: 99 JSONs; `texts/`: 4 `.txt`; zzgl. 2 `.mcmeta`.
  - `assets/witherutils/` (**1 Datei**): `mixins.witherutils.json` (verweist auf `geni.withercore.mixin` mit `LiquidBlockRendererMixin`, `SignalGetterMixin`, `BlockBehaviourPropertiesMixin`).
  - **BESTÄTIGT (Fehlend):** `src/main/resources/META-INF/` (`neoforge.mods.toml`, `accesstransformer.cfg`) und `src/main/resources/data/` existieren nicht.

---

## C. Vorhandene Systeme und Komponenten (Aktiver Bereich `net/minecraft/`)

Die folgende Aufstellung umfasst **ausschließlich die 42 nachweislich mit Code implementierten `.ts`-Dateien**. Alle übrigen 4.806 `.ts`-Dateien enthalten keinerlei Logik oder Typdefinitionen.

### C.1 Kern, Ressourcen & Mathematik

- **BESTÄTIGT:**
  - `resources/ResourceLocation.ts` (`ResourceLocation`): Namespace/Path-Normalisierung, Path-Traversal-Schutz (`..`, `\0`), `toAssetUrl(subFolder, extension)`.
  - `core/Registry.ts` & `core/registries/BuiltInRegistries.ts` (`Registry<T>`, `BuiltInRegistries`): Generische ID/Instanz-Maps für `BLOCK` und `ITEM`.
  - `core/Direction.ts` (`Axis`, `DirectionName`, `Direction`) & `core/BlockPos.ts` (`BlockPos`): Achsen, Richtungsvektoren, Blockkoordinaten inkl. `relative()`.
  - `world/phys/Vec3.ts` (`Vec3`), `AABB.ts` (`AABB`), `HitResult.ts` (`HitResultType`, `HitResult`), `BlockHitResult.ts` (`BlockHitResult`).

### C.2 Block-, Item-, Welt- und Inventarmodell

- **BESTÄTIGT:**
  - `world/level/block/state/properties/`: `Property.ts` (`PropertyValue`, `Property<T>`), `BooleanProperty.ts`, `IntegerProperty.ts`, `EnumProperty.ts`, `BlockStateProperties.ts` (`SNOWY`, `AXIS`, `MOISTURE`).
  - `world/level/block/state/`: `BlockBehaviour.ts` (`BlockProperties`, `BlockBehaviour`), `StateDefinition.ts`, `BlockState.ts` (Variantenschlüssel, `matchesVariantString`, Kollisions-AABB).
  - `world/level/block/`: `Block.ts`, `Blocks.ts` (**12 registrierte Blöcke**: `AIR`, `GRASS_BLOCK`, `DIRT`, `COBBLESTONE`, `OAK_PLANKS`, `OAK_LOG`, `GLASS`, `GRAVEL`, `CLAY`, `FARMLAND`, `OBSIDIAN`, `BEDROCK`).
  - `world/item/`: `Item.ts` (`ItemProperties`, `Item`), `BlockItem.ts`, `ItemStack.ts`, `Items.ts` (**24 registrierte Items**: 11 `BlockItem`s + 13 Standalone-`iron_*`-Items).
  - `world/level/`: `ChunkPos.ts`, `chunk/LevelChunk.ts`, `Level.ts` (`ChunkChangeListener`, Chunk-Verwaltung, Kollisionsabfragen, Raycast-`clip`).
  - `client/multiplayer/ClientLevel.ts` (`ClientLevel` extends `Level`): Generiert deterministisch eine 4×4-Chunk-Demo-Welt (`x ∈ [-32..31], z ∈ [-32..31]`) mit Hügel-Terrain, Kiesweg, Tonbecken, Farmland-Garten, Pavillon, Holzstapeln und Obsidian-Monument.
  - `world/Container.ts` (`Container`), `world/inventory/`: `Slot.ts`, `CraftingContainer.ts`, `ResultContainer.ts`, `AbstractContainerMenu.ts` (`ClickType`, `AbstractContainerMenu` mit Left/Right-Pickup, Half-Split, Stack-Merge, Quick-Move, Hotbar-Swap), `InventoryMenu.ts` (`ArmorSlotKind`, `InventorySlotMeta`, `InventoryMenu` mit 46 Slots: 2×2-Crafting, 4 Rüstungsslots, 27 Main-Slots, 9 Hotbar-Slots, 1 Offhand-Slot).

### C.3 Rendering-, Asset- und Client-Orchestrator-Systeme

- **BESTÄTIGT:**
  - `client/renderer/AssetManager.ts`: Lädt `/assets/manifest.json` (vom `minecraftAssetsPlugin` in `vite.config.ts` erzeugt/ausgeliefert), cached JSONs, `THREE.Texture` (`NearestFilter`, `SRGBColorSpace`) und `THREE.MeshStandardMaterial`; protokolliert fehlende Referenzen und Ladefehler (`AssetAuditReport`).
  - `client/renderer/block/BlockStateLoader.ts`: Lädt `assets/<ns>/blockstates/<name>.json`, löst `variants` inkl. exakter/partieller Variantenschlüssel und gewichteter/koordinatengehashter Array-Varianten (`x`, `y`, `uvlock`) auf (kein `multipart`).
  - `client/renderer/block/ModelResolver.ts`: Löst JSON-Elternketten (`parent`), Texturvariablen (`#...`), Element-Geometrie (`from`/`to`/`faces`), UV-Mapping, `cullface` und `x`/`y`-Blockstate-Rotationen auf; enthält eingebaute Fallbacks für `minecraft:block/cube`, `minecraft:item/generated`, `minecraft:item/handheld`, `minecraft:builtin/generated`.
  - `client/renderer/block/BlockRenderDispatcher.ts`: Baut aus `ResolvedModel` nach Material-Buckets gruppierte `THREE.Group`-Meshes mit Vertex-Shade und Tint-Farben.
  - `client/renderer/entity/ItemRenderer.ts`: Baut Block-Items via `BlockRenderDispatcher` und 2D-Items als pixelgenau extrudierte 3D-Meshes anhand der Alphamaske aus `textures/item/*.png`.
  - `client/renderer/LevelRenderer.ts` (686 Zeilen): Baut Chunk-Meshes inkl. Nachbar-Face-Culling, verwaltet Himmel/Sonne/Wolken und `day`/`sunset`-Beleuchtung, Block-Ziel-Outline und rendert Offscreen-RenderTargets für **Block-Thumbnails**, **Block-Inspektor-Previews** und einen **3D-Spieler-Avatar** inkl. Ausrüstung & Held-Item.
  - `client/renderer/GameRenderer.ts`: `THREE.WebGLRenderer` (inkl. SwiftShader/Software-GL-Erkennung), `PerspectiveCamera`, `RoomEnvironment`-PMREM-Lighting, First-Person-Hand/Item-Anchor, `OrbitControls`-Umschaltung, WebGL-Context-Lost/Restored-Handler.
  - `client/gui/Font.ts`: Liest `assets/minecraft/font/default.json` und `include/default.json` aus und ermittelt die Bitmap-ASCII-Textur-URL (noch kein vollständiger Text-Renderer auf Canvas/Screen).
  - `client/Minecraft.ts` (649 Zeilen): Zentraler Client-Controller (`start()`, Render-Loop mit SwiftShader-Sync-Fallback, Tastatur-/Maus-/PointerLock-Events, Blockabbau/-platzierung mit `oak_log`-Achsenausrichtung & Spieler-Kollisionsprüfung, Inventar-Klick-Weiterleitung, `ClientSnapshot`-Observer für eine externe UI-Schicht).

---

## D. Technischer Zustand

### D.1 Funktionierende / substanziell implementierte Bausteine

- **BESTÄTIGT:**
  - Die 40 nicht-spielerabhängigen TypeScript-Module (Ressourcen, Blockstates, Modelle, Registries, Level/Chunks, Three.js-Chunk-/Item-/Avatar-Rendering, ContainerMenu-Logik) sind in sich sauber nach Java-OOP-Stil typisiert (`*.ts`-Endungen in den Imports).
  - `vite.config.ts` besitzt einen zentralen `/assets/*`-Resolver samt `/assets/manifest.json`-Generator für Dev und Build ohne Path-Traversal.

### D.2 Kritische Defekte & unvollständige Implementierungen

1. **BESTÄTIGT — Gebrochene Typprüfung (`npx tsc --noEmit` schlägt fehl, 9 Fehler):**
   - `Minecraft.ts`, `GameRenderer.ts`, `AbstractContainerMenu.ts` und `InventoryMenu.ts` importieren `Player` aus `../world/entity/player/Player.ts` und `Inventory` aus `../world/entity/player/Inventory.ts`.
   - Sowohl `Player.ts` (121 B) als auch `Inventory.ts` (119 B) wurden auf einzeilige `// ...`-Kommentar-Platzhalter zurückgesetzt und exportieren nichts.
   - Abhängige, zwingend erwartete Verträge fehlen dadurch komplett: `Player` (`x, y, z, yaw, pitch, health, food, armor, experienceLevel, experienceProgress, inventory, inventoryMenu, updatePhysics(), getEyePosition(), getLookVector(), getBoundingBox(), triggerSwing(), resetSpawn()`) und `Inventory` (`selected, armor, selectSlot(), setSlot(), getSelected(), getHotbarItems(), getItem(), setItem(), Inventory.canStackTogether()`).
2. **BESTÄTIGT — Kein Browser-Einstiegspunkt / keine UI-Schicht vorhanden:**
   - `index.html` enthält lediglich `<div id="root"></div>`, aber **kein `<script type="module">`** zum Bootstrappen von `Minecraft.ts`.
   - `src/main/java/net/minecraft/client/main/Main.ts` ist `0` Bytes leer.
   - `Minecraft.ts` stellt zwar ein UI-Snapshot-API (`subscribe(listener)`, `ClientSnapshot`, `renderBlockPreview()`, `renderInventoryAvatar()`) bereit, doch es existiert im Repository weder eine DOM-/Canvas-UI noch `Gui.ts`/`GuiGraphics.ts`/`Screen.ts`/`AbstractContainerScreen.ts` (alle Kommentar-Platzhalter), noch das frühere React-Frontend (`src/main/java/net/frontend/` wurde entfernt).
3. **BESTÄTIGT — 99,1 % der `.ts`-Dateien sind leere oder kommentierte Platzhalter:**
   - 4.806 von 4.848 `.ts`-Dateien (635 Kommentar-Einzeiler, 4.171 `0`-Byte-Dateien) enthalten keinen Code.
4. **BESTÄTIGT — Veraltete/unbenutzte Web-Abhängigkeiten & Plugins:**
   - `vite.config.ts` lädt `@vitejs/plugin-react()`, und `package.json` führt `react`, `react-dom`, `lucide-react`, `motion`, `zustand`, `@google/genai`, `express` ohne jeglichen Import im Quellcode.
5. **BESTÄTIGT — Keine automatisierten Tests:**
   - Im gesamten Projekt existieren keine Unit-, Integrations- oder Browser-Testdateien (`*test*` / `*spec*`); `net/minecraft/gametest/` enthält 36 leere `0`-Byte-Dateien.
6. **BESTÄTIGT — Zurückgestellter Java-Bereich unvollständig:**
   - `geni/withercore/` und `geni/witherapi/` sind vorhanden, aber `geni/witherutils/` und `geni/witherdata/` enthalten nur `empty.txt`, und `src/main/resources/META-INF/` (`accesstransformer.cfg`, `neoforge.mods.toml` aus `build.gradle`) fehlt. Solange Java zurückgestellt ist, entsteht dadurch kein akuter Blocker für die Frontend-Arbeit, aber Java-Builds sind auf diesem Stand nicht ausführbar.

### D.3 Vorbereitete, aber noch nicht implementierte Systeme

- **BESTÄTIGT:**
  - `client/gui/` (286 Dateien; nur `Font.ts` teilimplementiert, `Gui.ts`, `GuiGraphics.ts`, `Screen.ts`, `AbstractContainerScreen.ts` nur Kommentar-Platzhalter).
  - `world/entity/` inkl. `world/entity/ai/`, `player/`, `animal/`, `monster/`, `npc/`, `projectile/`, `vehicle/` (nur Kommentar-/0-Byte-Platzhalter, trotz Verknüpfung von `Minecraft.ts` auf `Player`).
  - `client/sounds/`, `sounds/`, `network/`, `server/`, `commands/`, `data/`, `nbt/`, `advancements/`, `stats/`, `tags/` (reine Platzhalter).
  - `assets/minecraft/shaders/` (200 Vanilla-Shader-Dateien vorhanden) und `assets/minecraft/particles/` (99 Partikel-JSONs vorhanden), beide werden von den aktuellen Three.js-Renderern noch nicht ausgewertet.

---

## E. Wissensbasis-Abgleich (`.aistudio/` vs. Repository-Realität)

### E.1 Bestätigte Übereinstimmungen

- **BESTÄTIGT:** `.aistudio/AGENTS.md` (Version 4), `.aistudio/PROJECT_STATUS.md`, `.aistudio/knowledge/project_architecture.md`, `.aistudio/knowledge/react_frontend.md` und `.aistudio/workflows/00_workflow_index.md` spiegeln die geltende Projektentscheidung korrekt wider: `src/main/java/net/minecraft/` (`.ts` + Three.js, Java-OOP) = aktiv; `src/main/java/net/frontend/` = abgeschafft; `src/main/java/geni/` = zurückgestellt.
- **BESTÄTIGT:** `.aistudio/knowledge/resources_and_assets.md` und `blockstates_and_models.md` entsprechen weitgehend der tatsächlichen Umsetzung in `vite.config.ts`, `AssetManager.ts`, `BlockStateLoader.ts` und `ModelResolver.ts`.
- **BESTÄTIGT:** Alle 80 in `.aistudio/PACKAGE_CONTENTS.md` gelisteten Dateien existieren exakt im `.aistudio/`-Verzeichnis.

### E.2 Veraltete, widersprüchliche oder unvollständige Dokumentation

1. **Widerspruch `index.html` / `package.json` / `vite.config.ts` vs. „kein React / reines `.ts`":**
   - **BESTÄTIGT:** `AGENTS.md`, `PROJECT_STATUS.md` und `react_frontend.md` schließen React/`net/frontend/` aus. Real besitzt `package.json` jedoch weiterhin `react`, `react-dom`, `@vitejs/plugin-react`, `lucide-react`, `motion`, `zustand`, `vite.config.ts` bindet `react()` ein, und `index.html` hat `<div id="root"></div>` ohne Modul-Script.
2. **Fehlende Dokumentation des kaputten Ist-Zustands bei `Player.ts`, `Inventory.ts` und fehlendem Entrypoint:**
   - **BESTÄTIGT:** `.aistudio/` beschreibt die aktuelle `net/minecraft/`-Schicht als aktiven, ausbaubaren Kern. Dass durch die automatisierte Platzhalter-Umwandlung (`entititty.py` / `rename.py`) die zuvor existierenden `Player.ts` und `Inventory.ts` überschrieben wurden und `tsc --noEmit` daher mit 9 Fehlern fehlschlägt sowie `index.html` keinen Startpunkt mehr hat, ist nirgends dokumentiert.
3. **Unbekanntes Archiv `src/main/java/net/neoforged/neoforge/neoforge.zip` auf GitHub:**
   - **BESTÄTIGT:** Auf GitHub `main` liegt `src/main/java/net/neoforged/neoforge/neoforge.zip` (lokal nicht vorhanden), das in `.aistudio/` nirgends beschrieben wird.
4. **Fehlende Entity-/AI-Architekturdokumentation in Version 4:**
   - **BESTÄTIGT:** In `.aistudio/knowledge/` fehlen spezialisierte Dokumente zu `world/entity` und `world/entity/ai` (`ENTITY-ARCHITECTURE.md`, `AI-SYSTEM-GUIDE.md`, `FILE-INVENTORY.md`, `TYPESCRIPT-IMPLEMENTATION-WORKFLOW.md`), obwohl im Repo hunderte Entity-/AI-Kommentarplatzhalter aus `descriptions.txt` vorhanden sind.
5. **Unvollständigkeiten in `wither_core_inventory.md` & `00`–`10` (historische Java-Doku):**
   - **BESTÄTIGT:** `wither_core_inventory.md` nennt die real im Repo liegenden 3 Mixin-Klassen unter `geni/withercore/mixin/` sowie `assets/witherutils/mixins.witherutils.json` und die 23 `witherapi`-Dateien (inkl. `soulbank/`, `IBlockMulti`, `ICustomBlockProperties`) nicht explizit; `04_main_mod.md` und `06_datagen.md` verweisen auf `WitherUtils.java` und `geni.witherdata.generator.*`, die im aktuellen Checkout fehlen (`empty.txt`). Da Java zurückgestellt ist, hat dies derzeit keine Priorität.
6. **Kleinere Abweichungen innerhalb `.aistudio/`:**
   - **BESTÄTIGT:** `PACKAGE_CONTENTS.md` listet `AI_STUDIO_PRESERVATION_RULES.md`, die 0-Byte-Datei `.aistudio/7319271d-6d1f-4e96-8c98-9f649bfc6b8d` sowie `implementation_plan.md` nicht (nachträglich per Commit `59f5b58` bzw. lokal hinzugekommen).
   - **BESTÄTIGT:** `AI_STUDIO_PRESERVATION_RULES.md` schreibt `implementations_plan.md` (mit `s`) und nennt `.aistudio/backups/scripts/` für Skripte, während der Artifact-Pfad `implementation_plan.md` heißt und die Python-Skripte unter `.aistudio/backups/python/` liegen.
   - **BESTÄTIGT:** `metadata.json` führt `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`, und `.env.example` führt `GEMINI_API_KEY`, obwohl keinerlei Gemini-API-Integration im Code vorhanden ist.

---

## F. Offene Punkte & Klärungsbedarf

1. **UNGEKLÄRT — UI-Technologie für HUD / Inventar / Inspektor:**  
   `Minecraft.ts` emittiert bereits `ClientSnapshot`-Daten (Hotbar, 46 Inventar-Slots, Zielblock, Spielerwerte) für eine UI-Schicht und rendert 3D-Thumbnails/Avatare. Ohne `net/frontend/` muss vor dem nächsten Entwicklungsschritt entschieden werden, wie die UI umgesetzt wird:
   - reines TypeScript + DOM/HTML5-Canvas im Bereich `src/main/java/net/minecraft/client/gui/` (im Einklang mit der Entscheidung „keine separate React-Architektur“), **oder**
   - gezielter Einsatz von `.tsx`/React für HUD/Screens innerhalb einer explizit freigegebenen Struktur.
2. **UNGEKLÄRT — Herkunft/Soll-Zustand von `Player.ts`, `Inventory.ts` und `neoforge.zip`:**  
   Es ist zu klären, ob `Player.ts` und `Inventory.ts` auf Basis der in `Minecraft.ts`, `GameRenderer.ts` und `InventoryMenu.ts` exakt ablesbaren API-Verträge neu implementiert werden sollen (oder aus früherer Git-Historie wiederhergestellt werden), und welche Rolle `neoforge.zip` auf GitHub `main` spielt.
3. **UNGEKLÄRT — Aufräumen von `package.json`, `vite.config.ts` und `metadata.json`:**  
   Soll `vite.config.ts` (`@vitejs/plugin-react`) und `package.json` (`react`, `zustand`, `motion`, `@google/genai`, `express`, etc.) bereinigt werden oder vorerst unverändert bleiben?
4. **BESTÄTIGT (Technisches Risiko) — `.aistudio/7319271d-6d1f-4e96-8c98-9f649bfc6b8d` und lokales `implementation_plan.md`:**  
   Im `.aistudio/`-Root liegt eine 0-Byte-Datei mit der Artifact-UUID, und im veränderlichen Artifact-Ordner liegt noch ein abgelehnter Planentwurf (`implementation_plan.md` vom 02./04.12.). Vor einem künftigen PLAN-Durchlauf müssen gemäß `AI_STUDIO_PRESERVATION_RULES.md` relevante Stände nach `.aistudio/berichte/` gesichert werden.

---

## G. Empfehlungen (Nächste Schritte nach Freigabe)

1. **EMPFEHLUNG (Schritt 1 — Architektur- & UI-Entscheidung treffen):**  
   Verbindlich festlegen, ob HUD, Inventar (`InventoryScreen`) und Asset-Inspektor künftig als **reine TypeScript-Klassen (`Gui.ts`, `GuiGraphics.ts`, `Screen.ts`, `AbstractContainerScreen.ts`)** ohne React umgesetzt werden (empfohlen passend zu `AGENTS.md` / `PROJECT_STATUS.md`).
2. **EMPFEHLUNG (Schritt 2 — Compile-Fähigkeit wiederherstellen: `Player.ts` & `Inventory.ts`):**  
   Basierend auf den bereits fest verdrahteten Schnittstellen in `Minecraft.ts`, `GameRenderer.ts`, `AbstractContainerMenu.ts` und `InventoryMenu.ts` die Klassen `Inventory` und `Player` (sowie ggf. `Entity` / `LivingEntity` als minimale Basistypen) unter `src/main/java/net/minecraft/world/entity/` sauber in `.ts` implementieren, bis `npx tsc --noEmit` mit **0 Fehlern** durchläuft. *(Abhängigkeit: Basis für jeden Start der Engine).*
3. **EMPFEHLUNG (Schritt 3 — Minimalen Browser-Einstiegspunkt schaffen):**  
   `src/main/java/net/minecraft/client/main/Main.ts` implementieren, um `new Minecraft(container).start()` zu starten, und in `index.html` über `<script type="module" src="/src/main/java/net/minecraft/client/main/Main.ts"></script>` einbinden. *(Abhängigkeit: Schritt 2).*
4. **EMPFEHLUNG (Schritt 4 — GUI-Grundschicht & HUD in reinem TypeScript aufbauen):**  
   `GuiGraphics.ts`, `Gui.ts` (Crosshair, Hotbar mit gerenderten Block-Thumbnails/Item-PNGs, Target-Block-Info, Statuswerte) und anschließend `Screen.ts` / `InventoryScreen` auf Basis von `InventoryMenu.ts` und `assets/minecraft/textures/gui/` aufbauen. *(Abhängigkeit: Schritte 1–3).*
5. **EMPFEHLUNG (Schritt 5 — Optional danach Config- & Doku-Sync):**  
   Nach verifiziertem Start der Web-App `vite.config.ts`/`package.json` von nicht mehr benötigten React-Altlasten bereinigen (falls reines TypeScript bestätigt wurde) und `.aistudio/` gezielt nachziehen.

---

## H. Zusammenfassung

- **Tatsächlicher Projektzustand (BESTÄTIGT):** Das Repository besitzt eine solide, weitgehend implementierte **Three.js + Resource-Loader-Kernbasis** (42 aktive `.ts`-Module, 504 Vanilla-Assets) unter `src/main/java/net/minecraft/`, ist aber aktuell **weder kompilierbar noch im Browser lauffähig**, weil `Player.ts` und `Inventory.ts` auf Einzeilen-Kommentare zurückgesetzt wurden, `index.html` keinen Script-Einstieg lädt und `net/frontend/` ohne Ersatz entfernt wurde.
- **Wichtigste Erkenntnisse (BESTÄTIGT):**
  1. 4.806 von 4.848 `.ts`-Dateien sind reine Platzhalter (`0`-Byte oder Kommentar-Einzeiler); die gesamte echte Logik steckt in 42 Dateien rund um `Minecraft.ts`, `LevelRenderer.ts`, `GameRenderer.ts`, `AssetManager.ts`, `ModelResolver.ts`, `Level.ts` und `InventoryMenu.ts`.
  2. `npx tsc --noEmit` liefert genau **9 Fehler**, die sich sämtlich auf die fehlenden Exporte `Player` und `Inventory` zurückführen lassen.
  3. Die V4-Dokumentation in `.aistudio/` bildet die strategischen Entscheidungen (`net/minecraft/` aktiv, Java zurückgestellt, `net/frontend/` überholt) korrekt ab, spiegelt aber die akuten Code-Brüche und die in `package.json`/`vite.config.ts` verbliebenen React-Reste noch nicht wider.
- **Kritische Punkte:** Fehlende Startkette (`index.html`/`Main.ts`), gebrochene `Player`/`Inventory`-Imports und offene UI-Architekturfrage (reines TypeScript/Canvas/DOM vs. React).
- **Empfohlener nächster Arbeitsschritt:** Nach deiner Entscheidung zur UI-Strategie zuerst `Player.ts` und `Inventory.ts` wiederherstellen, `tsc --noEmit` grün machen und `Main.ts` + `index.html` für einen startfähigen 3D-Laufzeitkern verdrahten.

---

## Anhang: Sicherungs- und Änderungsprotokoll

- **Veränderte oder gelöschte Bestandsdateien:** Keine.
- **Angelegte Sicherungen:** Keine erforderlich, da keine bestehende Datei geändert, überschrieben oder gelöscht wurde.
- **Neu erstellte Datei:** `.aistudio/berichte/projekt_bestandsaufnahme_2026-12-04.md`.
