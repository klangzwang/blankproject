import type {Container} from '../Container.ts';
import {ItemStack} from '../item/ItemStack.ts';

export class ResultContainer implements Container {
  private result: ItemStack = ItemStack.EMPTY;

  public getContainerSize(): number {
    return 1;
  }

  public isEmpty(): boolean {
    return this.result.isEmpty();
  }

  public getItem(_slot: number): ItemStack {
    return this.result;
  }

  public setItem(_slot: number, stack: ItemStack): void {
    this.result = stack;
  }

  public removeItem(_slot: number, amount: number): ItemStack {
    if (this.result.isEmpty() || amount <= 0) return ItemStack.EMPTY;
    const taken = this.result.copy();
    this.result = ItemStack.EMPTY;
    return taken;
  }

  public setChanged(): void {
    // Result is driven by crafting matrix updates
  }
}
