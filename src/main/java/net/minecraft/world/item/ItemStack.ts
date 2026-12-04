import type {BlockState} from '../level/block/state/BlockState.ts';
import type {Item} from './Item.ts';

export class ItemStack {
  public static readonly EMPTY = new ItemStack(null, 0);

  private readonly item: Item | null;
  private count: number;
  private customBlockState?: BlockState;

  constructor(item: Item | null, count = 1, customBlockState?: BlockState) {
    this.item = item;
    this.count = item ? Math.max(0, count) : 0;
    this.customBlockState = customBlockState;
  }

  public isEmpty(): boolean {
    return !this.item || this.count <= 0;
  }

  public getItem(): Item | null {
    return this.item;
  }

  public getCount(): number {
    return this.count;
  }

  public setCount(count: number): void {
    this.count = Math.max(0, count);
  }

  public getCustomBlockState(): BlockState | undefined {
    return this.customBlockState;
  }

  public getDisplayName(): string {
    if (!this.item) return '';
    if (this.customBlockState && this.customBlockState.getVariantKey()) {
      return `${this.item.displayName} (${this.customBlockState.getVariantKey()})`;
    }
    return this.item.displayName;
  }

  public copy(): ItemStack {
    return new ItemStack(this.item, this.count, this.customBlockState);
  }
}
