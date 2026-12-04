# WitherCore-Inventar – Projektarchiv-Snapshot

## Zweck und Verbindlichkeit

Dieses Dokument ist ein Navigationsinventar der Java-Dateien, die im vom Nutzer bereitgestellten vollständigen Projektarchiv `blankproject.zip` vorhanden waren. Es ist **kein API-Vertrag** und ersetzt keine Quellcodeprüfung. Dateinamen und Pfade sind aus dem Archiv übernommen; daraus werden keine Methoden, Konstruktoren, Generics, Lifecycle-Regeln oder Laufzeitverhalten abgeleitet.

Vor jeder WitherCore-Änderung muss AI Studio den aktuellen Checkout öffnen und die relevanten Dateien tatsächlich lesen. Wenn der aktuelle Checkout vom Snapshot abweicht, gilt der aktuelle Quellcode; dieses Inventar muss im selben Arbeitsschritt aktualisiert werden, sofern die Abweichung dauerhaft relevant ist.

Snapshot-Zählung:
- Deferred-Registration: 18 Java-Dateien
- Helper: 12 Java-Dateien
- Utilities: 16 Java-Dateien
- Shader: 4 Java-Dateien
- Ausgewählte abstrakte/Basis-Klassen und wiederverwendbare Basistypen: 21 Java-Dateien

## 1. Deferred Registration

Vor neuen Registrierungen diese vorhandenen Typen prüfen. Insbesondere bewerten, ob Block, BlockItem und BlockEntityType kohärent über vorhandene Register-APIs verknüpft werden können. Eine API-Erweiterung ist nur nach Analyse von Registrierungslifecycle, Registry-Key, Holder/Supplier, Typabhängigkeiten und Aufrufstellen zulässig.

- `src/main/java/geni/withercore/common/registration/DatapackDeferredRegister.java`
- `src/main/java/geni/withercore/common/registration/DeferredMapCodecHolder.java`
- `src/main/java/geni/withercore/common/registration/DeferredMapCodecRegister.java`
- `src/main/java/geni/withercore/common/registration/DoubleDeferredRegister.java`
- `src/main/java/geni/withercore/common/registration/DoubleWrappedRegistryObject.java`
- `src/main/java/geni/withercore/common/registration/INamedEntry.java`
- `src/main/java/geni/withercore/common/registration/WUTDeferredHolder.java`
- `src/main/java/geni/withercore/common/registration/WUTDeferredRegister.java`
- `src/main/java/geni/withercore/common/registration/impl/BlockDeferredRegister.java`
- `src/main/java/geni/withercore/common/registration/impl/BlockRegistryObject.java`
- `src/main/java/geni/withercore/common/registration/impl/EntityTypeDeferredRegister.java`
- `src/main/java/geni/withercore/common/registration/impl/EntityTypeRegistryObject.java`
- `src/main/java/geni/withercore/common/registration/impl/ItemDeferredRegister.java`
- `src/main/java/geni/withercore/common/registration/impl/ItemRegistryObject.java`
- `src/main/java/geni/withercore/common/registration/impl/SoundEventDeferredRegister.java`
- `src/main/java/geni/withercore/common/registration/impl/SoundEventRegistryObject.java`
- `src/main/java/geni/withercore/common/registration/impl/TileEntityTypeDeferredRegister.java`
- `src/main/java/geni/withercore/common/registration/impl/TileEntityTypeRegistryObject.java`

## 2. Helper

Vor Implementierung von Hilfslogik die vorhandenen Klassen nach passender Funktion durchsuchen. Methoden-Signaturen und Side-Safety ausschließlich aus dem aktuellen Quellcode entnehmen.

- `src/main/java/geni/withercore/common/helper/AtlasTextureHelper.java`
- `src/main/java/geni/withercore/common/helper/BlockHighlightHelper.java`
- `src/main/java/geni/withercore/common/helper/ColorHelper.java`
- `src/main/java/geni/withercore/common/helper/FieldReflectionHelper.java`
- `src/main/java/geni/withercore/common/helper/IOHelper.java`
- `src/main/java/geni/withercore/common/helper/NNList.java`
- `src/main/java/geni/withercore/common/helper/NullHelper.java`
- `src/main/java/geni/withercore/common/helper/PowerNodeHelper.java`
- `src/main/java/geni/withercore/common/helper/RenderHelper.java`
- `src/main/java/geni/withercore/common/helper/SplineHelper.java`
- `src/main/java/geni/withercore/common/helper/TickHelper.java`
- `src/main/java/geni/withercore/common/helper/Ticker.java`

## 3. Utilities

Diese Utility-Klassen sind verpflichtende Suchziele bei fachlich passenden Aufgaben. Bestehende Funktionen wiederverwenden; Erweiterungen nur innerhalb einer klaren Zuständigkeit.

- `src/main/java/geni/withercore/common/util/AthenaCtmHelper.java`
- `src/main/java/geni/withercore/common/util/BlockEntityUtil.java`
- `src/main/java/geni/withercore/common/util/BlockUtil.java`
- `src/main/java/geni/withercore/common/util/ClientRegistrationUtil.java`
- `src/main/java/geni/withercore/common/util/EnergyUtil.java`
- `src/main/java/geni/withercore/common/util/FacingUtil.java`
- `src/main/java/geni/withercore/common/util/FluidUtil.java`
- `src/main/java/geni/withercore/common/util/GuiUtil.java`
- `src/main/java/geni/withercore/common/util/HydroPhysicsCalculator.java`
- `src/main/java/geni/withercore/common/util/ItemStackUtil.java`
- `src/main/java/geni/withercore/common/util/ParticleUtil.java`
- `src/main/java/geni/withercore/common/util/RelativeSide.java`
- `src/main/java/geni/withercore/common/util/ScreenUtil.java`
- `src/main/java/geni/withercore/common/util/SoundUtil.java`
- `src/main/java/geni/withercore/common/util/TranslationUtil.java`
- `src/main/java/geni/withercore/common/util/Utils.java`

## 4. Shader-Infrastruktur

Vor jeder Shader-Implementierung alle folgenden Klassen lesen und deren tatsächliche Rollen, Lifecycle, Ressourcenbindung, Uniforms und Render-Hooks aus dem Code nachvollziehen. Keine parallele Shader-Verwaltung erstellen, bevor eine konkrete technische Unzulänglichkeit des bestehenden Systems belegt ist.

- `src/main/java/geni/withercore/client/shader/BaseShader.java`
- `src/main/java/geni/withercore/client/shader/SdfShaderConfig.java`
- `src/main/java/geni/withercore/client/shader/SdfShaderRenderer.java`
- `src/main/java/geni/withercore/client/shader/WitherBaseShader.java`

## 5. Abstrakte Klassen und wiederverwendbare Basistypen

Diese Klassen sind Prüfziele, keine Pflicht zur Vererbung. AI Studio muss bei überlappender Funktionalität prüfen, ob Erweiterung, neuer geschützter Extension-Point, neue Abstraktion, Komposition oder konkrete Implementierung am sinnvollsten ist. Bei Nichtverwendung einer passenden Basis ist die Entscheidung kurz zu begründen.

- `src/main/java/geni/withercore/common/world/level/block/WitherAbstractBlock.java`
- `src/main/java/geni/withercore/common/world/level/block/WitherBlock.java`
- `src/main/java/geni/withercore/common/world/level/block/entity/WitherBlockEntity.java`
- `src/main/java/geni/withercore/common/world/level/block/entity/WitherFuncBlockEntity.java`
- `src/main/java/geni/withercore/common/world/level/block/entity/WitherMachineBlockEntity.java`
- `src/main/java/geni/withercore/common/world/item/WitherItem.java`
- `src/main/java/geni/withercore/common/world/item/WitherInventoryItem.java`
- `src/main/java/geni/withercore/common/world/entity/WitherEntity.java`
- `src/main/java/geni/withercore/common/world/entity/WitherInventoryEntity.java`
- `src/main/java/geni/withercore/common/menu/WitherAbstractMenu.java`
- `src/main/java/geni/withercore/common/menu/blockentity/WitherMachineMenu.java`
- `src/main/java/geni/withercore/common/menu/blockentity/WitherMenu.java`
- `src/main/java/geni/withercore/client/gui/WitherAbstractScreen.java`
- `src/main/java/geni/withercore/client/gui/WitherAbstractBlockEntityScreen.java`
- `src/main/java/geni/withercore/client/gui/WitherAbstractEntityScreen.java`
- `src/main/java/geni/withercore/client/gui/WitherAbstractItemScreen.java`
- `src/main/java/geni/withercore/client/block/render/entity/AbstractBlockEntityRenderer.java`
- `src/main/java/geni/withercore/client/block/render/entity/AbstractGeoBlockRenderer.java`
- `src/main/java/geni/withercore/client/entity/render/AbstractEntityRenderer.java`
- `src/main/java/geni/withercore/client/entity/render/AbstractGeoEntityRenderer.java`
- `src/main/java/geni/withercore/client/item/render/AbstractItemRenderer.java`

## 6. Arbeitsregel bei neuen Core-Bausteinen

Wenn eine Aufgabe eine neue wiederverwendbare Core-Klasse, Methode, Abstraktion oder Register-Funktion hervorbringt:

1. Implementierung und tatsächliche API zuerst im Quellcode verifizieren.
2. Verbraucher und passende Folgeanwendungsfälle identifizieren.
3. Dieses Inventar aktualisieren, wenn sich der Bestand ändert.
4. Das passende Knowledge-Dokument, Beispiele und Workflows aktualisieren.
5. `.aistudio/CHANGELOG.md` ergänzen.
6. Keine geplante oder vorgeschlagene API als bereits implementiert dokumentieren.

## 7. Snapshot-Grenze

Dieses Inventar beschreibt ausschließlich die Dateipfade aus dem bereitgestellten Archiv. Es bestätigt nicht, dass jede Klasse produktiv verwendet wird, öffentlich zugänglich ist, kompiliert oder für eine konkrete Aufgabe geeignet ist. Vor Implementierung stets den aktuellen Checkout prüfen.
