import type {Container} from '../Container.ts';
import {ItemStack} from '../item/ItemStack.ts';

export class CraftingContainer implements Container {
  public readonly width: number;
  public readonly height: number;
  private readonly items: ItemStack[];
  private readonly onChanged?: () => void;

  constructor(width = 2, height = 2, onChanged?: () => void) {
    this.width = width;
    this.height = height;
    this.items = new Array<ItemStack>(width * height).fill(ItemStack.EMPTY);
    this.onChanged = onChanged;
  }

  public getContainerSize(): number {
    return this.items.length;
  }

  public isEmpty(): boolean {
    return this.items.every((s) => s.isEmpty());
  }

  public getItem(slot: number): ItemStack {
    return this.items[slot] ?? ItemStack.EMPTY;
  }

  public setItem(slot: number, stack: ItemStack): void {
    if (slot < 0 || slot >= this.items.length) return;
    this.items[slot] = stack;
    this.setChanged();
  }

  public removeItem(slot: number, amount: number): ItemStack {
    const cur = this.getItem(slot);
    if (cur.isEmpty() || amount <= 0) return ItemStack.EMPTY;
    const take = Math.min(amount, cur.getCount());
    const result = new ItemStack(cur.getItem(), take, cur.getCustomBlockState());
    const rem = cur.getCount() - take;
    this.items[slot] =
      rem > 0 ? new ItemStack(cur.getItem(), rem, cur.getCustomBlockState()) : ItemStack.EMPTY;
    this.setChanged();
    return result;
  }

  public setChanged(): void {
    this.onChanged?.();
  }
}
