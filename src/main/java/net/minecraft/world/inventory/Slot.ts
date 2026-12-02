import type {Container} from '../Container.ts';
import type {ItemStack} from '../item/ItemStack.ts';

export class Slot {
  public readonly container: Container;
  public readonly slot: number;
  public readonly x: number;
  public readonly y: number;
  public index = 0;

  constructor(container: Container, slot: number, x: number, y: number) {
    this.container = container;
    this.slot = slot;
    this.x = x;
    this.y = y;
  }

  public getItem(): ItemStack {
    return this.container.getItem(this.slot);
  }

  public hasItem(): boolean {
    return !this.getItem().isEmpty();
  }

  public set(stack: ItemStack): void {
    this.container.setItem(this.slot, stack);
    this.setChanged();
  }

  public remove(amount: number): ItemStack {
    const removed = this.container.removeItem(this.slot, amount);
    this.setChanged();
    return removed;
  }

  public setChanged(): void {
    this.container.setChanged();
  }

  public mayPlace(_stack: ItemStack): boolean {
    return true;
  }

  public mayPickup(): boolean {
    return true;
  }

  public getMaxStackSize(stack?: ItemStack): number {
    if (stack && !stack.isEmpty()) {
      return stack.getItem()?.maxStackSize ?? 64;
    }
    return 64;
  }
}
