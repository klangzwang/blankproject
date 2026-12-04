// Inventory: Verwaltet das komplette Spielerinventar (Hotbar, Hauptinventar, Rüstung, Offhand) und Synchronisation.
import type {Container} from '../../Container.ts';
import {ItemStack} from '../../item/ItemStack.ts';
import {Items} from '../../item/Items.ts';

export class Inventory implements Container {
  public static readonly HOTBAR_SIZE = 9;
  public static readonly MAIN_SIZE = 27;
  public static readonly INVENTORY_SIZE = Inventory.HOTBAR_SIZE + Inventory.MAIN_SIZE; // 36
  public static readonly ARMOR_START = 36;
  public static readonly ARMOR_SIZE = 4;
  public static readonly OFFHAND_SLOT = 40;
  public static readonly TOTAL_SIZE = 41;

  public readonly items: ItemStack[];
  public readonly armor: ItemStack[];
  public offhand: ItemStack = ItemStack.EMPTY;
  public selected = 0;

  private readonly changeListeners = new Set<() => void>();

  constructor() {
    this.items = new Array<ItemStack>(Inventory.INVENTORY_SIZE).fill(ItemStack.EMPTY);
    this.armor = new Array<ItemStack>(Inventory.ARMOR_SIZE).fill(ItemStack.EMPTY);
    this.populateDefaultLoadout();
  }

  public static canStackTogether(a: ItemStack, b: ItemStack): boolean {
    if (a.isEmpty() || b.isEmpty()) return false;
    const itemA = a.getItem();
    const itemB = b.getItem();
    if (!itemA || !itemB || !itemA.id.equals(itemB.id)) return false;
    const stateA = a.getCustomBlockState()?.toString() ?? '';
    const stateB = b.getCustomBlockState()?.toString() ?? '';
    return stateA === stateB;
  }

  private populateDefaultLoadout(): void {
    // Hotbar (0..8)
    this.items[0] = new ItemStack(Items.GRASS_BLOCK, 64);
    this.items[1] = new ItemStack(Items.DIRT, 64);
    this.items[2] = new ItemStack(Items.COBBLESTONE, 64);
    this.items[3] = new ItemStack(Items.OAK_PLANKS, 64);
    this.items[4] = new ItemStack(Items.OAK_LOG, 64);
    this.items[5] = new ItemStack(Items.GLASS, 64);
    this.items[6] = new ItemStack(Items.IRON_PICKAXE, 1);
    this.items[7] = new ItemStack(Items.IRON_SWORD, 1);
    this.items[8] = new ItemStack(Items.OBSIDIAN, 64);

    // Main inventory (9..35) starter blocks, materials & iron gear
    this.items[9] = new ItemStack(Items.GRAVEL, 64);
    this.items[10] = new ItemStack(Items.CLAY, 64);
    this.items[11] = new ItemStack(Items.FARMLAND, 64);
    this.items[12] = new ItemStack(Items.BEDROCK, 64);
    this.items[13] = new ItemStack(Items.IRON_INGOT, 16);
    this.items[14] = new ItemStack(Items.IRON_AXE, 1);
    this.items[15] = new ItemStack(Items.IRON_SHOVEL, 1);
    this.items[16] = new ItemStack(Items.IRON_HOE, 1);
    this.items[18] = new ItemStack(Items.IRON_HELMET, 1);
    this.items[19] = new ItemStack(Items.IRON_CHESTPLATE, 1);
    this.items[20] = new ItemStack(Items.IRON_LEGGINGS, 1);
    this.items[21] = new ItemStack(Items.IRON_BOOTS, 1);
  }

  public addChangeListener(listener: () => void): () => void {
    this.changeListeners.add(listener);
    return () => this.changeListeners.delete(listener);
  }

  public selectSlot(slot: number): void {
    const normalized = ((Math.trunc(slot) % Inventory.HOTBAR_SIZE) + Inventory.HOTBAR_SIZE) % Inventory.HOTBAR_SIZE;
    this.selected = normalized;
    this.setChanged();
  }

  public getSelected(): ItemStack {
    return this.getItem(this.selected);
  }

  public setSlot(slot: number, stack: ItemStack): void {
    this.setItem(slot, stack);
  }

  public getHotbarItems(): ItemStack[] {
    return this.items.slice(0, Inventory.HOTBAR_SIZE);
  }

  public getArmorPoints(): number {
    let total = 0;
    for (const piece of this.armor) {
      const item = piece.getItem();
      if (!item) continue;
      if (item.id.equals(Items.IRON_HELMET.id)) total += 2;
      else if (item.id.equals(Items.IRON_CHESTPLATE.id)) total += 6;
      else if (item.id.equals(Items.IRON_LEGGINGS.id)) total += 5;
      else if (item.id.equals(Items.IRON_BOOTS.id)) total += 2;
    }
    return total;
  }

  public getContainerSize(): number {
    return Inventory.TOTAL_SIZE;
  }

  public isEmpty(): boolean {
    return (
      this.items.every((s) => s.isEmpty()) &&
      this.armor.every((s) => s.isEmpty()) &&
      this.offhand.isEmpty()
    );
  }

  public getItem(slot: number): ItemStack {
    if (slot >= 0 && slot < Inventory.INVENTORY_SIZE) {
      return this.items[slot] ?? ItemStack.EMPTY;
    }
    if (slot >= Inventory.ARMOR_START && slot < Inventory.ARMOR_START + Inventory.ARMOR_SIZE) {
      return this.armor[slot - Inventory.ARMOR_START] ?? ItemStack.EMPTY;
    }
    if (slot === Inventory.OFFHAND_SLOT) {
      return this.offhand;
    }
    return ItemStack.EMPTY;
  }

  public setItem(slot: number, stack: ItemStack): void {
    const normalized = stack.isEmpty() ? ItemStack.EMPTY : stack;
    if (slot >= 0 && slot < Inventory.INVENTORY_SIZE) {
      this.items[slot] = normalized;
      this.setChanged();
      return;
    }
    if (slot >= Inventory.ARMOR_START && slot < Inventory.ARMOR_START + Inventory.ARMOR_SIZE) {
      this.armor[slot - Inventory.ARMOR_START] = normalized;
      this.setChanged();
      return;
    }
    if (slot === Inventory.OFFHAND_SLOT) {
      this.offhand = normalized;
      this.setChanged();
    }
  }

  public removeItem(slot: number, amount: number): ItemStack {
    const cur = this.getItem(slot);
    if (cur.isEmpty() || amount <= 0) return ItemStack.EMPTY;

    const take = Math.min(amount, cur.getCount());
    const removed = new ItemStack(cur.getItem(), take, cur.getCustomBlockState());
    const rem = cur.getCount() - take;
    const next =
      rem > 0 ? new ItemStack(cur.getItem(), rem, cur.getCustomBlockState()) : ItemStack.EMPTY;

    this.setItem(slot, next);
    return removed;
  }

  public add(stack: ItemStack): boolean {
    const item = stack.getItem();
    if (!item || stack.isEmpty()) return false;

    let remaining = stack.getCount();
    const maxStack = item.maxStackSize;
    let changed = false;

    // 1. Merge into matching stacks in hotbar + main inventory
    for (let i = 0; i < Inventory.INVENTORY_SIZE && remaining > 0; i++) {
      const existing = this.items[i];
      if (!existing.isEmpty() && Inventory.canStackTogether(stack, existing)) {
        const space = maxStack - existing.getCount();
        if (space > 0) {
          const transfer = Math.min(space, remaining);
          this.items[i] = new ItemStack(
            item,
            existing.getCount() + transfer,
            existing.getCustomBlockState(),
          );
          remaining -= transfer;
          changed = true;
        }
      }
    }

    // 2. Place remainder into empty slots
    for (let i = 0; i < Inventory.INVENTORY_SIZE && remaining > 0; i++) {
      if (this.items[i].isEmpty()) {
        const transfer = Math.min(maxStack, remaining);
        this.items[i] = new ItemStack(item, transfer, stack.getCustomBlockState());
        remaining -= transfer;
        changed = true;
      }
    }

    stack.setCount(remaining);
    if (changed) {
      this.setChanged();
    }
    return remaining === 0 || changed;
  }

  public setChanged(): void {
    for (const listener of this.changeListeners) {
      listener();
    }
  }
}
