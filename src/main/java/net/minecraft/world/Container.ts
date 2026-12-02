import type {ItemStack} from './item/ItemStack.ts';

export interface Container {
  getContainerSize(): number;
  isEmpty(): boolean;
  getItem(slot: number): ItemStack;
  removeItem(slot: number, amount: number): ItemStack;
  setItem(slot: number, stack: ItemStack): void;
  setChanged(): void;
}
