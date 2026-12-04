// Minecraft-Klasse für Minecraft-Client und Client-Funktionalität: Gui.
import type {Item} from '../../world/item/Item.ts';
import {Items} from '../../world/item/Items.ts';
import type {BlockState} from '../../world/level/block/state/BlockState.ts';
import type {ClientSnapshot, Minecraft} from '../Minecraft.ts';
import {GuiGraphics} from './GuiGraphics.ts';
import type {Screen} from './screens/Screen.ts';
import {InventoryScreen} from './screens/inventory/InventoryScreen.ts';

export class Gui {
  private readonly minecraft: Minecraft;
  private readonly root: HTMLElement;

  private readonly hudLayer: HTMLElement;
  private readonly screenLayer: HTMLElement;
  private readonly coordsEl: HTMLElement;
  private readonly camBtn: HTMLButtonElement;
  private readonly timeBtn: HTMLButtonElement;
  private readonly resetBtn: HTMLButtonElement;
  private readonly invBtn: HTMLButtonElement;
  private readonly inspectorBtn: HTMLButtonElement;

  private readonly hintBoxEl: HTMLElement;
  private readonly targetBoxEl: HTMLElement;
  private readonly crosshairEl: HTMLElement;

  private readonly heldLabelEl: HTMLElement;
  private readonly armorCanvas: HTMLCanvasElement;
  private readonly healthCanvas: HTMLCanvasElement;
  private readonly foodCanvas: HTMLCanvasElement;
  private readonly xpLevelEl: HTMLElement;
  private readonly xpFillEl: HTMLElement;
  private readonly hotbarEl: HTMLElement;
  private readonly hotbarSlotEls: HTMLElement[] = [];

  private readonly inspectorEl: HTMLElement;
  private readonly inspectorCanvas: HTMLCanvasElement;
  private readonly inspectorTitleEl: HTMLElement;
  private readonly inspectorVariantSelect: HTMLSelectElement;
  private readonly inspectorEquipBtn: HTMLButtonElement;
  private readonly inspectorAuditEl: HTMLElement;
  private readonly inspectorItemBtns = new Map<string, HTMLButtonElement>();

  private loadingOverlay: HTMLElement | null;
  private contextLostOverlay: HTMLElement | null = null;

  private activeScreen: Screen | null = null;
  private inspectorOpen = false;
  private selectedInspectorItem: Item | null = null;
  private selectedInspectorState: BlockState | null = null;
  private previewTimer: number | null = null;
  private previewYaw = 0.65;
  private lastSnapshot: ClientSnapshot | null = null;
  private unsubscribe: () => void = () => {};

  constructor(minecraft: Minecraft, root: HTMLElement) {
    GuiGraphics.ensureStyles();
    this.minecraft = minecraft;
    this.root = root;

    this.hudLayer = GuiGraphics.createEl('div', 'mc-hud-layer');
    this.screenLayer = GuiGraphics.createEl('div', 'mc-screen-layer');

    // Top bar: telemetry + quick action buttons
    const topBar = GuiGraphics.createEl('div', 'mc-top-bar');

    this.coordsEl = GuiGraphics.createEl('div', 'mc-panel mc-telemetry-bar', 'XYZ 0.0 / 0.0 / 0.0');

    const controlsBar = GuiGraphics.createEl('div', 'mc-panel mc-controls-bar');
    this.camBtn = GuiGraphics.createEl('button', 'mc-btn', 'Kamera: 1st-Person');
    this.camBtn.type = 'button';
    this.camBtn.addEventListener('click', () => this.minecraft.toggleCameraMode());

    this.timeBtn = GuiGraphics.createEl('button', 'mc-btn', 'Zeit: Tag');
    this.timeBtn.type = 'button';
    this.timeBtn.addEventListener('click', () => this.minecraft.toggleTimeOfDay());

    this.resetBtn = GuiGraphics.createEl('button', 'mc-btn', 'Welt Reset');
    this.resetBtn.type = 'button';
    this.resetBtn.addEventListener('click', () => this.minecraft.resetWorldAndPlayer());

    this.invBtn = GuiGraphics.createEl('button', 'mc-btn', 'Inventar [E]');
    this.invBtn.type = 'button';
    this.invBtn.addEventListener('click', () => {
      this.minecraft.setInventoryOpen(!this.lastSnapshot?.inventoryOpen);
    });

    this.inspectorBtn = GuiGraphics.createEl('button', 'mc-btn', 'Inspektor [I]');
    this.inspectorBtn.type = 'button';
    this.inspectorBtn.addEventListener('click', () => this.toggleInspector());

    controlsBar.append(this.camBtn, this.timeBtn, this.resetBtn, this.invBtn, this.inspectorBtn);
    topBar.append(this.coordsEl, controlsBar);

    // Center hints & targeted block info
    const centerHint = GuiGraphics.createEl('div', 'mc-center-hint');
    this.hintBoxEl = GuiGraphics.createEl(
      'div',
      'mc-hint-box',
      'Klick ins 3D-Fenster: Maussteuerung · WASD Bewegung · Space Sprung · LMB Abbau · RMB Platzieren · E Inventar',
    );
    this.targetBoxEl = GuiGraphics.createEl('div', 'mc-target-box');
    this.targetBoxEl.style.display = 'none';
    centerHint.append(this.hintBoxEl, this.targetBoxEl);

    // Crosshair
    this.crosshairEl = GuiGraphics.createEl('div', 'mc-crosshair');
    this.crosshairEl.style.display = 'none';

    // Bottom HUD (held label, armor/health/food bars, XP bar, 9-slot hotbar)
    const bottomHud = GuiGraphics.createEl('div', 'mc-bottom-hud');
    this.heldLabelEl = GuiGraphics.createEl('div', 'mc-held-label');

    const statusStack = GuiGraphics.createEl('div', 'mc-status-stack');
    const vitalsRow = GuiGraphics.createEl('div', 'mc-vitals-row');
    const vitalsLeft = GuiGraphics.createEl('div', 'mc-vitals-left');

    this.armorCanvas = document.createElement('canvas');
    this.armorCanvas.className = 'mc-status-canvas';
    this.armorCanvas.style.display = 'none';

    this.healthCanvas = document.createElement('canvas');
    this.healthCanvas.className = 'mc-status-canvas';
    vitalsLeft.append(this.armorCanvas, this.healthCanvas);

    this.foodCanvas = document.createElement('canvas');
    this.foodCanvas.className = 'mc-status-canvas';
    vitalsRow.append(vitalsLeft, this.foodCanvas);

    const xpWrap = GuiGraphics.createEl('div', 'mc-xp-wrap');
    this.xpFillEl = GuiGraphics.createEl('div', 'mc-xp-fill');
    this.xpFillEl.style.width = '0%';
    this.xpLevelEl = GuiGraphics.createEl('span', 'mc-xp-level');
    xpWrap.append(this.xpFillEl, this.xpLevelEl);

    statusStack.append(vitalsRow, xpWrap);

    this.hotbarEl = GuiGraphics.createEl('div', 'mc-hotbar');
    for (let i = 0; i < 9; i++) {
      const slotEl = GuiGraphics.createEl('div', 'mc-slot');
      const idx = i;
      slotEl.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.minecraft.selectHotbarSlot(idx);
      });
      this.hotbarSlotEls.push(slotEl);
      this.hotbarEl.appendChild(slotEl);
    }

    bottomHud.append(this.heldLabelEl, statusStack, this.hotbarEl);

    this.hudLayer.append(topBar, centerHint, bottomHud);

    // Block / Asset Inspector Drawer
    this.inspectorEl = GuiGraphics.createEl('div', 'mc-panel mc-inspector-drawer');
    const inspHeader = GuiGraphics.createEl('div', 'mc-inv-header');
    inspHeader.appendChild(GuiGraphics.createEl('span', 'mc-inv-title', 'BLOCK- & ASSET-INSPEKTOR'));
    const inspClose = GuiGraphics.createEl('button', 'mc-btn', '×');
    inspClose.type = 'button';
    inspClose.addEventListener('click', () => this.setInspectorOpen(false));
    inspHeader.appendChild(inspClose);

    const previewWrap = GuiGraphics.createEl('div', 'mc-inspector-preview-wrap');
    this.inspectorCanvas = document.createElement('canvas');
    this.inspectorCanvas.className = 'mc-inspector-canvas';
    this.inspectorCanvas.width = 160;
    this.inspectorCanvas.height = 160;

    const previewMeta = GuiGraphics.createEl('div');
    previewMeta.style.display = 'flex';
    previewMeta.style.flexDirection = 'column';
    previewMeta.style.gap = '6px';
    previewMeta.style.flex = '1';
    previewMeta.style.minWidth = '0';

    this.inspectorTitleEl = GuiGraphics.createEl('div', 'mc-inv-title', 'Auswahl');
    this.inspectorTitleEl.style.fontSize = '13px';

    this.inspectorVariantSelect = document.createElement('select');
    this.inspectorVariantSelect.className = 'mc-btn';
    this.inspectorVariantSelect.style.width = '100%';
    this.inspectorVariantSelect.style.display = 'none';
    this.inspectorVariantSelect.addEventListener('change', () => {
      if (!this.selectedInspectorItem) return;
      const block = this.selectedInspectorItem.getBlock();
      if (!block) return;
      const states = block.getStateDefinition().getPossibleStates();
      const idx = Number(this.inspectorVariantSelect.value);
      this.selectedInspectorState = states[idx] ?? block.defaultBlockState();
      void this.refreshInspectorPreview();
    });

    this.inspectorEquipBtn = GuiGraphics.createEl('button', 'mc-btn is-active', 'In aktiven Slot legen');
    this.inspectorEquipBtn.type = 'button';
    this.inspectorEquipBtn.addEventListener('click', () => {
      if (!this.selectedInspectorItem) return;
      void this.minecraft.equipItemToActiveSlot(
        this.selectedInspectorItem,
        this.selectedInspectorState ?? undefined,
      );
    });

    previewMeta.append(this.inspectorTitleEl, this.inspectorVariantSelect, this.inspectorEquipBtn);
    previewWrap.append(this.inspectorCanvas, previewMeta);

    const itemListEl = GuiGraphics.createEl('div', 'mc-inspector-list');
    const allItems = Items.getAllRegistered();
    for (const item of allItems) {
      const btn = GuiGraphics.createEl('button', 'mc-inspector-item', item.displayName);
      btn.type = 'button';
      btn.title = item.id.toString();
      btn.addEventListener('click', () => this.selectInspectorItem(item));
      this.inspectorItemBtns.set(item.id.toString(), btn);
      itemListEl.appendChild(btn);
    }

    this.inspectorAuditEl = GuiGraphics.createEl('div', 'mc-hint-box');
    this.inspectorAuditEl.style.fontFamily = 'var(--mc-font-mono)';
    this.inspectorAuditEl.style.fontSize = '11px';

    this.inspectorEl.append(inspHeader, previewWrap, itemListEl, this.inspectorAuditEl);

    // Loading overlay until Minecraft.start() completes
    this.loadingOverlay = GuiGraphics.createEl(
      'div',
      'mc-banner-overlay',
      'Lade Minecraft-Assets, Blockstates und Chunks...',
    );

    // Screen backdrop click closes inventory only if desired? Keep explicit button/E/ESC to avoid misclicks.
    this.root.append(
      this.hudLayer,
      this.crosshairEl,
      this.inspectorEl,
      this.screenLayer,
      this.loadingOverlay,
    );

    if (allItems.length > 0) {
      this.selectInspectorItem(allItems[0]);
    }

    window.addEventListener('keydown', this.handleKeyDown);
    this.unsubscribe = this.minecraft.subscribe((snap) => this.render(snap));
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (this.activeScreen && this.activeScreen.onKeyDown(e)) {
      return;
    }

    if (e.code === 'KeyE') {
      e.preventDefault();
      this.minecraft.setInventoryOpen(!this.lastSnapshot?.inventoryOpen);
      return;
    }

    if (e.code === 'KeyI') {
      e.preventDefault();
      this.toggleInspector();
      return;
    }

    if (e.code === 'KeyV') {
      e.preventDefault();
      this.minecraft.toggleCameraMode();
      return;
    }

    if (e.code === 'KeyT') {
      e.preventDefault();
      this.minecraft.toggleTimeOfDay();
      return;
    }

    if (e.code === 'Escape' && this.inspectorOpen) {
      e.preventDefault();
      this.setInspectorOpen(false);
    }
  };

  public toggleInspector(): void {
    this.setInspectorOpen(!this.inspectorOpen);
  }

  public setInspectorOpen(open: boolean): void {
    if (this.inspectorOpen === open) return;
    this.inspectorOpen = open;
    this.inspectorEl.classList.toggle('is-open', open);
    this.inspectorBtn.classList.toggle('is-active', open);

    if (open) {
      this.minecraft.exitPointerLock();
      void this.refreshInspectorPreview();
      if (this.previewTimer === null) {
        this.previewTimer = window.setInterval(() => {
          this.previewYaw += 0.12;
          void this.refreshInspectorPreview();
        }, 140);
      }
    } else if (this.previewTimer !== null) {
      clearInterval(this.previewTimer);
      this.previewTimer = null;
    }
  }

  private selectInspectorItem(item: Item): void {
    this.selectedInspectorItem = item;
    for (const [id, btn] of this.inspectorItemBtns.entries()) {
      btn.classList.toggle('is-selected', id === item.id.toString());
    }

    const block = item.getBlock();
    this.inspectorTitleEl.textContent = item.displayName;
    this.inspectorVariantSelect.innerHTML = '';

    if (block) {
      const states = block.getStateDefinition().getPossibleStates();
      if (states.length > 1) {
        states.forEach((st, idx) => {
          const opt = document.createElement('option');
          opt.value = String(idx);
          opt.textContent = st.getVariantKey() || 'default';
          if (st === block.defaultBlockState()) opt.selected = true;
          this.inspectorVariantSelect.appendChild(opt);
        });
        this.inspectorVariantSelect.style.display = 'block';
      } else {
        this.inspectorVariantSelect.style.display = 'none';
      }
      this.selectedInspectorState = block.defaultBlockState();
    } else {
      this.inspectorVariantSelect.style.display = 'none';
      this.selectedInspectorState = null;
    }

    if (this.inspectorOpen) {
      void this.refreshInspectorPreview();
    }
  }

  private async refreshInspectorPreview(): Promise<void> {
    if (!this.selectedInspectorItem || !this.lastSnapshot?.ready) return;
    await this.minecraft.renderBlockPreview(this.inspectorCanvas, {
      item: this.selectedInspectorItem,
      blockState: this.selectedInspectorState,
      yaw: this.previewYaw,
      pitch: 0.42,
    });
  }

  public render(snap: ClientSnapshot): void {
    this.lastSnapshot = snap;

    if (snap.ready && this.loadingOverlay) {
      this.loadingOverlay.remove();
      this.loadingOverlay = null;
    }

    if (snap.contextLost && !this.contextLostOverlay) {
      this.contextLostOverlay = GuiGraphics.createEl(
        'div',
        'mc-banner-overlay',
        'WebGL-Kontext verloren – versuche Wiederherstellung...',
      );
      this.root.appendChild(this.contextLostOverlay);
    } else if (!snap.contextLost && this.contextLostOverlay) {
      this.contextLostOverlay.remove();
      this.contextLostOverlay = null;
    }

    // Coordinates & mode buttons
    const {x, y, z} = snap.playerPos;
    this.coordsEl.textContent = `XYZ ${x.toFixed(1)} / ${y.toFixed(1)} / ${z.toFixed(1)}`;

    this.camBtn.textContent =
      snap.cameraMode === 'first-person' ? 'Kamera: 1st-Person [V]' : 'Kamera: Orbit [V]';
    this.camBtn.classList.toggle('is-active', snap.cameraMode === 'orbit');

    this.timeBtn.textContent = snap.timeOfDay === 'day' ? 'Zeit: Tag [T]' : 'Zeit: Sonnenuntergang [T]';
    this.timeBtn.classList.toggle('is-active', snap.timeOfDay === 'sunset');

    this.invBtn.classList.toggle('is-active', snap.inventoryOpen);

    // Crosshair & hints
    const showCrosshair =
      snap.ready &&
      !snap.inventoryOpen &&
      snap.cameraMode === 'first-person' &&
      snap.pointerLocked;
    this.crosshairEl.style.display = showCrosshair ? 'block' : 'none';
    this.hintBoxEl.style.display =
      snap.ready && !snap.pointerLocked && !snap.inventoryOpen ? 'block' : 'none';

    if (snap.targetBlock) {
      const tb = snap.targetBlock;
      const variant = tb.variantKey ? ` [${tb.variantKey}]` : '';
      this.targetBoxEl.textContent = `${tb.displayName}${variant} @ ${tb.pos.x}, ${tb.pos.y}, ${tb.pos.z} (${tb.face})`;
      this.targetBoxEl.style.display = 'flex';
    } else {
      this.targetBoxEl.style.display = 'none';
    }

    // Vitals & XP
    if (snap.armor > 0) {
      this.armorCanvas.style.display = 'block';
      GuiGraphics.drawStatusBarCanvas(this.armorCanvas, 'armor', snap.armor, 20);
    } else {
      this.armorCanvas.style.display = 'none';
    }
    GuiGraphics.drawStatusBarCanvas(this.healthCanvas, 'health', snap.health, 20);
    GuiGraphics.drawStatusBarCanvas(this.foodCanvas, 'food', snap.food, 20);

    this.xpFillEl.style.width = `${Math.max(0, Math.min(100, snap.experienceProgress * 100))}%`;
    this.xpLevelEl.textContent = snap.experienceLevel > 0 ? String(snap.experienceLevel) : '';

    // Held item label & hotbar
    this.heldLabelEl.textContent = snap.heldDisplayName || '';
    for (let i = 0; i < 9; i++) {
      const slotEl = this.hotbarSlotEls[i];
      const slotSnap = snap.hotbar[i];
      slotEl.classList.toggle('is-selected', i === snap.selectedSlot);
      if (slotSnap) {
        GuiGraphics.renderStackIntoSlot(slotEl, slotSnap, String(i + 1));
      }
    }

    // Audit summary inside inspector
    const nsMc = snap.audit.manifest?.namespaces['minecraft'];
    const totalAssets = nsMc ? nsMc.totalFiles : 0;
    const missingCount = snap.audit.missingReferences.length;
    const errorCount = snap.audit.loadErrors.length;
    this.inspectorAuditEl.textContent = `Assets: ${totalAssets} Dateien · Fehlend: ${missingCount} · Fehler: ${errorCount}`;

    // Screen lifecycle (InventoryScreen)
    if (snap.inventoryOpen) {
      if (!this.activeScreen) {
        this.activeScreen = new InventoryScreen();
        this.activeScreen.init(this.minecraft, this.screenLayer);
      }
      this.screenLayer.classList.add('is-open');
      this.activeScreen.render(snap);
    } else if (this.activeScreen) {
      this.screenLayer.classList.remove('is-open');
      this.activeScreen.onClose();
      this.activeScreen = null;
    }
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    this.unsubscribe();
    if (this.previewTimer !== null) {
      clearInterval(this.previewTimer);
      this.previewTimer = null;
    }
    if (this.activeScreen) {
      this.activeScreen.dispose();
      this.activeScreen = null;
    }
    this.hudLayer.remove();
    this.crosshairEl.remove();
    this.inspectorEl.remove();
    this.screenLayer.remove();
    this.loadingOverlay?.remove();
    this.contextLostOverlay?.remove();
  }
}
