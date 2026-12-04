import type {Block} from '../level/block/Block.ts';
import {Item, type ItemProperties} from './Item.ts';

export class BlockItem extends Item {
  public readonly block: Block;

  constructor(block: Block, props: ItemProperties = {}) {
    super(block.id, {
      displayName: props.displayName ?? block.displayName,
      maxStackSize: props.maxStackSize ?? 64,
      category: 'block',
    });
    this.block = block;
  }

  public override getBlock(): Block {
    return this.block;
  }
}
