import type {InventoryMenuSlotSnapshot, ItemStackSnapshot, Minecraft} from '../../../Minecraft.ts';
import {GuiGraphics} from '../../GuiGraphics.ts';
import {Screen} from '../Screen.ts';

export abstract class AbstractContainerScreen extends Screen {
  protected readonly slotElements = new Map<number, HTMLElement>();
  protected hoveredSlot: InventoryMenuSlotSnapshot | null = null;
  protected footerInfoEl: HTMLElement | null = null;
  protected carriedEl: HTMLElement | null = null;

  private pointerMoveHandler = (e: MouseEvent) => {
    this.onMouseMove(e);
  };

  public override init(minecraft: Minecraft, host: HTMLElement): void {
    super.init(minecraft, host);
    window.addEventListener('mousemove', this.pointerMoveHandler);
  }

  protected ensureCarriedOverlay(): HTMLElement {
    if (!this.carriedEl) {
      this.carriedEl = GuiGraphics.createEl('div', 'mc-carried-cursor');
      document.body.appendChild(this.carriedEl);
    }
    return this.carriedEl;
  }

  protected updateCarriedOverlay(carried: ItemStackSnapshot | null): void {
    const el = this.ensureCarriedOverlay();
    if (!carried || !carried.itemId || carried.count <= 0) {
      el.style.display = 'none';
      el.innerHTML = '';
      return;
    }

    el.style.display = 'block';
    const box = GuiGraphics.createEl('div', 'mc-slot');
    box.style.background = 'transparent';
    box.style.border = 'none';
    GuiGraphics.renderStackIntoSlot(box, carried);
    el.innerHTML = '';
    el.appendChild(box);
  }

  protected createBoundSlot(
    slotMeta: InventoryMenuSlotSnapshot,
    hint?: string,
  ): HTMLElement {
    const el = GuiGraphics.createEl('div', 'mc-slot');
    el.dataset.slotIndex = String(slotMeta.slotIndex);

    el.addEventListener('mousedown', (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const button = e.button === 2 ? 1 : 0;
      this.minecraft.clickInventorySlot(slotMeta.slotIndex, button, e.shiftKey);
    });

    el.addEventListener('contextmenu', (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    });

    el.addEventListener('mouseenter', () => {
      this.hoveredSlot = slotMeta;
      this.updateFooterTooltip();
    });

    el.addEventListener('mouseleave', () => {
      if (this.hoveredSlot?.slotIndex === slotMeta.slotIndex) {
        this.hoveredSlot = null;
        this.updateFooterTooltip();
      }
    });

    GuiGraphics.renderStackIntoSlot(el, slotMeta, undefined, hint);
    this.slotElements.set(slotMeta.slotIndex, el);
    return el;
  }

  protected updateFooterTooltip(): void {
    if (!this.footerInfoEl) return;
    if (this.hoveredSlot && this.hoveredSlot.itemId) {
      this.footerInfoEl.textContent = `${this.hoveredSlot.displayName} (${this.hoveredSlot.itemId}) · Linksklick: aufnehmen · Rechtsklick: 1 Stk · Shift: schnell verschieben`;
    } else {
      this.footerInfoEl.textContent =
        'Linksklick: Stack aufnehmen/ablegen · Rechtsklick: halbieren/einzeln · 1–9 über Slot: Hotbar tauschen';
    }
  }

  protected onMouseMove(e: MouseEvent): void {
    if (this.carriedEl && this.carriedEl.style.display !== 'none') {
      this.carriedEl.style.left = `${e.clientX}px`;
      this.carriedEl.style.top = `${e.clientY}px`;
    }
  }

  public override onKeyDown(e: KeyboardEvent): boolean {
    if (e.code === 'Escape' || e.code === 'KeyE') {
      e.preventDefault();
      this.minecraft.setInventoryOpen(false);
      return true;
    }

    if (this.hoveredSlot && e.code >= 'Digit1' && e.code <= 'Digit9') {
      e.preventDefault();
      const hotbarIndex = Number(e.code.slice('Digit'.length)) - 1;
      this.minecraft.clickInventorySlot(this.hoveredSlot.slotIndex, 0, false, hotbarIndex);
      return true;
    }

    return false;
  }

  public override dispose(): void {
    window.removeEventListener('mousemove', this.pointerMoveHandler);
    this.slotElements.clear();
    this.hoveredSlot = null;
    if (this.carriedEl && this.carriedEl.parentNode) {
      this.carriedEl.parentNode.removeChild(this.carriedEl);
    }
    this.carriedEl = null;
    super.dispose();
  }
}
