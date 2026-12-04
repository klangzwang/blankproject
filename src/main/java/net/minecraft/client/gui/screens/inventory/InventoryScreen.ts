import type {ClientSnapshot, InventoryMenuSlotSnapshot, Minecraft} from '../../../Minecraft.ts';
import {GuiGraphics} from '../../GuiGraphics.ts';
import {AbstractContainerScreen} from './AbstractContainerScreen.ts';

export class InventoryScreen extends AbstractContainerScreen {
  private avatarCanvas: HTMLCanvasElement | null = null;
  private craftGridEl: HTMLElement | null = null;
  private resultWrapEl: HTMLElement | null = null;
  private armorColEl: HTMLElement | null = null;
  private offhandWrapEl: HTMLElement | null = null;
  private mainGridEl: HTMLElement | null = null;
  private hotbarGridEl: HTMLElement | null = null;

  private lastAvatarKey = '';
  private lastLookX = 0;
  private lastLookY = 0;
  private lastAvatarRender = 0;
  private avatarQueued = false;

  public override init(minecraft: Minecraft, host: HTMLElement): void {
    super.init(minecraft, host);

    const card = GuiGraphics.createEl('div', 'mc-inventory-card');
    card.addEventListener('mousedown', (e) => e.stopPropagation());

    const header = GuiGraphics.createEl('div', 'mc-inv-header');
    header.appendChild(GuiGraphics.createEl('span', 'mc-inv-title', 'INVENTAR & 2×2 CRAFTING'));
    const closeBtn = GuiGraphics.createEl('button', 'mc-btn', 'Schließen [E / ESC]');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => this.minecraft.setInventoryOpen(false));
    header.appendChild(closeBtn);
    card.appendChild(header);

    const topRow = GuiGraphics.createEl('div', 'mc-inv-top');
    this.armorColEl = GuiGraphics.createEl('div', 'mc-armor-col');
    topRow.appendChild(this.armorColEl);

    const avatarBox = GuiGraphics.createEl('div', 'mc-avatar-box');
    this.avatarCanvas = document.createElement('canvas');
    this.avatarCanvas.className = 'mc-avatar-canvas';
    this.avatarCanvas.width = 153;
    this.avatarCanvas.height = 210;
    avatarBox.appendChild(this.avatarCanvas);
    topRow.appendChild(avatarBox);

    const offhandCol = GuiGraphics.createEl('div', 'mc-armor-col');
    offhandCol.appendChild(GuiGraphics.createEl('span', 'mc-crafting-label', 'Offhand'));
    this.offhandWrapEl = GuiGraphics.createEl('div');
    offhandCol.appendChild(this.offhandWrapEl);
    topRow.appendChild(offhandCol);

    const craftArea = GuiGraphics.createEl('div', 'mc-crafting-area');
    craftArea.appendChild(GuiGraphics.createEl('span', 'mc-crafting-label', 'Herstellung (2×2)'));
    const craftRow = GuiGraphics.createEl('div', 'mc-crafting-row');
    this.craftGridEl = GuiGraphics.createEl('div', 'mc-craft-grid');
    const arrow = GuiGraphics.createEl('span', 'mc-craft-arrow', '→');
    this.resultWrapEl = GuiGraphics.createEl('div');
    craftRow.append(this.craftGridEl, arrow, this.resultWrapEl);
    craftArea.appendChild(craftRow);
    topRow.appendChild(craftArea);

    card.appendChild(topRow);

    card.appendChild(GuiGraphics.createEl('span', 'mc-crafting-label', 'Inventar'));
    this.mainGridEl = GuiGraphics.createEl('div', 'mc-inv-grid');
    card.appendChild(this.mainGridEl);

    card.appendChild(GuiGraphics.createEl('span', 'mc-crafting-label', 'Hotbar'));
    this.hotbarGridEl = GuiGraphics.createEl('div', 'mc-inv-grid');
    card.appendChild(this.hotbarGridEl);

    this.footerInfoEl = GuiGraphics.createEl('div', 'mc-inv-footer');
    this.updateFooterTooltip();
    card.appendChild(this.footerInfoEl);

    this.rootEl = card;
    host.appendChild(card);
  }

  public override render(snapshot: ClientSnapshot): void {
    if (
      !this.armorColEl ||
      !this.offhandWrapEl ||
      !this.craftGridEl ||
      !this.resultWrapEl ||
      !this.mainGridEl ||
      !this.hotbarGridEl
    ) {
      return;
    }

    const armorSlots: InventoryMenuSlotSnapshot[] = [];
    const craftSlots: InventoryMenuSlotSnapshot[] = [];
    let resultSlot: InventoryMenuSlotSnapshot | null = null;
    let offhandSlot: InventoryMenuSlotSnapshot | null = null;
    const mainSlots: InventoryMenuSlotSnapshot[] = [];
    const hotbarSlots: InventoryMenuSlotSnapshot[] = [];

    for (const meta of snapshot.inventorySlots) {
      switch (meta.kind) {
        case 'armor':
          armorSlots.push(meta);
          break;
        case 'craft':
          craftSlots.push(meta);
          break;
        case 'craftResult':
          resultSlot = meta;
          break;
        case 'offhand':
          offhandSlot = meta;
          break;
        case 'main':
          mainSlots.push(meta);
          break;
        case 'hotbar':
          hotbarSlots.push(meta);
          break;
      }
    }

    this.armorColEl.innerHTML = '';
    for (const a of armorSlots) {
      const hint =
        a.armorKind === 'helmet'
          ? 'Helm'
          : a.armorKind === 'chestplate'
            ? 'Brust'
            : a.armorKind === 'leggings'
              ? 'Bein'
              : 'Schuh';
      this.armorColEl.appendChild(this.createBoundSlot(a, hint));
    }

    this.offhandWrapEl.innerHTML = '';
    if (offhandSlot) {
      this.offhandWrapEl.appendChild(this.createBoundSlot(offhandSlot, 'Schild'));
    }

    this.craftGridEl.innerHTML = '';
    for (const c of craftSlots) {
      this.craftGridEl.appendChild(this.createBoundSlot(c));
    }

    this.resultWrapEl.innerHTML = '';
    if (resultSlot) {
      this.resultWrapEl.appendChild(this.createBoundSlot(resultSlot, 'Ergebnis'));
    }

    this.mainGridEl.innerHTML = '';
    for (const m of mainSlots) {
      this.mainGridEl.appendChild(this.createBoundSlot(m));
    }

    this.hotbarGridEl.innerHTML = '';
    for (let i = 0; i < hotbarSlots.length; i++) {
      const slotEl = this.createBoundSlot(hotbarSlots[i]);
      if (i === snapshot.selectedSlot) {
        slotEl.classList.add('is-selected');
      }
      this.hotbarGridEl.appendChild(slotEl);
    }

    // Re-sync hovered slot reference if still active
    if (this.hoveredSlot) {
      const updated = snapshot.inventorySlots.find(
        (s) => s.slotIndex === this.hoveredSlot?.slotIndex,
      );
      this.hoveredSlot = updated ?? null;
      this.updateFooterTooltip();
    }

    this.updateCarriedOverlay(snapshot.carriedItem);

    const armorSig = armorSlots.map((a) => a.itemId).join('|');
    const avatarKey = `${armorSig}:${snapshot.heldDisplayName}`;
    if (avatarKey !== this.lastAvatarKey) {
      this.lastAvatarKey = avatarKey;
      this.scheduleAvatarRender();
    }
  }

  protected override onMouseMove(e: MouseEvent): void {
    super.onMouseMove(e);
    if (!this.avatarCanvas) return;
    const rect = this.avatarCanvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 3;
    this.lastLookX = Math.max(-1, Math.min(1, (e.clientX - cx) / 180));
    this.lastLookY = Math.max(-1, Math.min(1, (e.clientY - cy) / 180));
    this.scheduleAvatarRender();
  }

  private scheduleAvatarRender(): void {
    const now = performance.now();
    if (now - this.lastAvatarRender < 55) {
      if (!this.avatarQueued) {
        this.avatarQueued = true;
        window.setTimeout(() => {
          this.avatarQueued = false;
          this.flushAvatarRender();
        }, 60);
      }
      return;
    }
    this.flushAvatarRender();
  }

  private flushAvatarRender(): void {
    if (!this.avatarCanvas) return;
    this.lastAvatarRender = performance.now();
    void this.minecraft.renderInventoryAvatar(
      this.avatarCanvas,
      this.lastLookX,
      this.lastLookY,
    );
  }
}
