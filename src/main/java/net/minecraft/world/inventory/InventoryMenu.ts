import type {Container} from '../Container.ts';
import type {Player} from '../entity/player/Player.ts';
import {Inventory} from '../entity/player/Inventory.ts';
import {ItemStack} from '../item/ItemStack.ts';
import {Items} from '../item/Items.ts';
import {AbstractContainerMenu, ClickType} from './AbstractContainerMenu.ts';
import {CraftingContainer} from './CraftingContainer.ts';
import {ResultContainer} from './ResultContainer.ts';
import {Slot} from './Slot.ts';

export type ArmorSlotKind = 'helmet' | 'chestplate' | 'leggings' | 'boots';

export interface InventorySlotMeta {
  slotIndex: number;
  kind: 'craftResult' | 'craft' | 'armor' | 'main' | 'hotbar' | 'offhand';
  armorKind?: ArmorSlotKind;
  x: number;
  y: number;
}

class ArmorSlot extends Slot {
  public readonly armorKind: ArmorSlotKind;

  constructor(container: Container, slot: number, x: number, y: number, armorKind: ArmorSlotKind) {
    super(container, slot, x, y);
    this.armorKind = armorKind;
  }

  public override getMaxStackSize(): number {
    return 1;
  }

  public override mayPlace(stack: ItemStack): boolean {
    const item = stack.getItem();
    if (!item) return false;
    switch (this.armorKind) {
      case 'helmet':
        return item.id.equals(Items.IRON_HELMET.id);
      case 'chestplate':
        return item.id.equals(Items.IRON_CHESTPLATE.id);
      case 'leggings':
        return item.id.equals(Items.IRON_LEGGINGS.id);
      case 'boots':
        return item.id.equals(Items.IRON_BOOTS.id);
    }
  }
}

class CraftingResultSlot extends Slot {
  private readonly craftSlots: CraftingContainer;
  private readonly onCrafted: () => void;

  constructor(
    craftSlots: CraftingContainer,
    resultContainer: Container,
    slot: number,
    x: number,
    y: number,
    onCrafted: () => void,
  ) {
    super(resultContainer, slot, x, y);
    this.craftSlots = craftSlots;
    this.onCrafted = onCrafted;
  }

  public override mayPlace(): boolean {
    return false;
  }

  public override remove(amount: number): ItemStack {
    const res = super.remove(amount);
    if (!res.isEmpty()) {
      for (let i = 0; i < this.craftSlots.getContainerSize(); i++) {
        if (!this.craftSlots.getItem(i).isEmpty()) {
          this.craftSlots.removeItem(i, 1);
        }
      }
      this.onCrafted();
    }
    return res;
  }
}

export class InventoryMenu extends AbstractContainerMenu {
  public static readonly RESULT_SLOT = 0;
  public static readonly CRAFT_SLOT_START = 1;
  public static readonly CRAFT_SLOT_END = 5;
  public static readonly ARMOR_SLOT_START = 5;
  public static readonly ARMOR_SLOT_END = 9;
  public static readonly INV_SLOT_START = 9;
  public static readonly INV_SLOT_END = 36;
  public static readonly HOTBAR_SLOT_START = 36;
  public static readonly HOTBAR_SLOT_END = 45;
  public static readonly SHIELD_SLOT = 45;

  public readonly craftSlots: CraftingContainer;
  public readonly resultSlots = new ResultContainer();
  public readonly slotMetas: InventorySlotMeta[] = [];
  private readonly playerInventory: Inventory;

  constructor(inventory: Inventory) {
    super();
    this.playerInventory = inventory;
    this.craftSlots = new CraftingContainer(2, 2, () => this.updateCraftingResult());

    // 0: Crafting result (154, 28)
    this.addSlotWithMeta(
      new CraftingResultSlot(
        this.craftSlots,
        this.resultSlots,
        0,
        154,
        28,
        () => this.updateCraftingResult(),
      ),
      'craftResult',
    );

    // 1..4: 2x2 Crafting grid
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        this.addSlotWithMeta(
          new Slot(this.craftSlots, col + row * 2, 98 + col * 18, 18 + row * 18),
          'craft',
        );
      }
    }

    // 5..8: Armor slots (Helmet=39, Chest=38, Legs=37, Boots=36)
    const armorLayout: Array<{invSlot: number; y: number; kind: ArmorSlotKind}> = [
      {invSlot: 39, y: 8, kind: 'helmet'},
      {invSlot: 38, y: 26, kind: 'chestplate'},
      {invSlot: 37, y: 44, kind: 'leggings'},
      {invSlot: 36, y: 62, kind: 'boots'},
    ];
    for (const a of armorLayout) {
      this.addSlotWithMeta(new ArmorSlot(inventory, a.invSlot, 8, a.y, a.kind), 'armor', a.kind);
    }

    // 9..35: Main inventory 3x9
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 9; col++) {
        this.addSlotWithMeta(
          new Slot(inventory, col + (row + 1) * 9, 8 + col * 18, 84 + row * 18),
          'main',
        );
      }
    }

    // 36..44: Hotbar 1x9
    for (let col = 0; col < 9; col++) {
      this.addSlotWithMeta(new Slot(inventory, col, 8 + col * 18, 142), 'hotbar');
    }

    // 45: Offhand shield slot (77, 62)
    this.addSlotWithMeta(new Slot(inventory, Inventory.OFFHAND_SLOT, 77, 62), 'offhand');
  }

  private addSlotWithMeta(
    slot: Slot,
    kind: InventorySlotMeta['kind'],
    armorKind?: ArmorSlotKind,
  ): void {
    const added = this.addSlot(slot);
    this.slotMetas.push({
      slotIndex: added.index,
      kind,
      armorKind,
      x: added.x,
      y: added.y,
    });
  }

  private updateCraftingResult(): void {
    const nonEmpty: Array<{slot: number; stack: ItemStack}> = [];
    for (let i = 0; i < this.craftSlots.getContainerSize(); i++) {
      const s = this.craftSlots.getItem(i);
      if (!s.isEmpty()) nonEmpty.push({slot: i, stack: s});
    }

    if (nonEmpty.length === 1) {
      const item = nonEmpty[0].stack.getItem();
      if (item && item.id.equals(Items.OAK_LOG.id)) {
        this.resultSlots.setItem(0, new ItemStack(Items.OAK_PLANKS, 4));
        return;
      }
      if (item && item.id.equals(Items.IRON_INGOT.id)) {
        this.resultSlots.setItem(0, new ItemStack(Items.IRON_NUGGET, 9));
        return;
      }
    }

    this.resultSlots.setItem(0, ItemStack.EMPTY);
  }

  public override clicked(
    slotIndex: number,
    button: number,
    clickType: ClickType,
    player: Player,
  ): void {
    if (slotIndex === InventoryMenu.RESULT_SLOT && clickType === ClickType.PICKUP) {
      const result = this.resultSlots.getItem(0);
      if (result.isEmpty()) return;
      const carried = this.getCarried();
      if (carried.isEmpty()) {
        const crafted = this.slots[0].remove(result.getCount());
        this.setCarried(crafted);
      } else if (
        Inventory.canStackTogether(carried, result) &&
        carried.getCount() + result.getCount() <= (carried.getItem()?.maxStackSize ?? 64)
      ) {
        const crafted = this.slots[0].remove(result.getCount());
        this.setCarried(
          new ItemStack(
            carried.getItem(),
            carried.getCount() + crafted.getCount(),
            carried.getCustomBlockState(),
          ),
        );
      }
      return;
    }

    super.clicked(slotIndex, button, clickType, player);
  }

  public override quickMoveStack(_player: Player, slotIndex: number): ItemStack {
    const slot = this.slots[slotIndex];
    if (!slot || !slot.hasItem()) return ItemStack.EMPTY;

    const stack = slot.getItem();
    const copy = stack.copy();

    if (slotIndex === InventoryMenu.RESULT_SLOT) {
      // Craft up to full available batches and move into player inventory
      while (!this.resultSlots.getItem(0).isEmpty()) {
        const batch = this.resultSlots.getItem(0).copy();
        if (!this.moveItemStackTo(batch, InventoryMenu.INV_SLOT_START, InventoryMenu.HOTBAR_SLOT_END, true)) {
          break;
        }
        slot.remove(this.resultSlots.getItem(0).getCount());
      }
      return copy;
    }

    const working = stack.copy();
    if (slotIndex >= InventoryMenu.CRAFT_SLOT_START && slotIndex < InventoryMenu.CRAFT_SLOT_END) {
      this.moveItemStackTo(working, InventoryMenu.INV_SLOT_START, InventoryMenu.HOTBAR_SLOT_END);
    } else if (
      (slotIndex >= InventoryMenu.ARMOR_SLOT_START && slotIndex < InventoryMenu.ARMOR_SLOT_END) ||
      slotIndex === InventoryMenu.SHIELD_SLOT
    ) {
      this.moveItemStackTo(working, InventoryMenu.INV_SLOT_START, InventoryMenu.HOTBAR_SLOT_END);
    } else {
      // Try moving armor into matching armor slot first
      let movedToArmor = false;
      for (let a = InventoryMenu.ARMOR_SLOT_START; a < InventoryMenu.ARMOR_SLOT_END; a++) {
        if (this.slots[a].mayPlace(working) && !this.slots[a].hasItem()) {
          movedToArmor = this.moveItemStackTo(working, a, a + 1);
          if (movedToArmor) break;
        }
      }
      if (!movedToArmor) {
        if (slotIndex >= InventoryMenu.INV_SLOT_START && slotIndex < InventoryMenu.INV_SLOT_END) {
          this.moveItemStackTo(
            working,
            InventoryMenu.HOTBAR_SLOT_START,
            InventoryMenu.HOTBAR_SLOT_END,
          );
        } else if (
          slotIndex >= InventoryMenu.HOTBAR_SLOT_START &&
          slotIndex < InventoryMenu.HOTBAR_SLOT_END
        ) {
          this.moveItemStackTo(
            working,
            InventoryMenu.INV_SLOT_START,
            InventoryMenu.INV_SLOT_END,
          );
        }
      }
    }

    if (working.getCount() === stack.getCount()) {
      return ItemStack.EMPTY;
    }

    slot.set(
      working.getCount() > 0
        ? new ItemStack(working.getItem(), working.getCount(), working.getCustomBlockState())
        : ItemStack.EMPTY,
    );
    return copy;
  }

  public override removed(player: Player): void {
    super.removed(player);
    for (let i = 0; i < this.craftSlots.getContainerSize(); i++) {
      const s = this.craftSlots.getItem(i);
      if (!s.isEmpty()) {
        this.playerInventory.add(s);
        this.craftSlots.setItem(i, ItemStack.EMPTY);
      }
    }
    this.resultSlots.setItem(0, ItemStack.EMPTY);
  }
}
