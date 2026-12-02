import {ResourceLocation} from '../../resources/ResourceLocation.ts';
import type {Block} from '../level/block/Block.ts';

export interface ItemProperties {
  maxStackSize?: number;
  displayName?: string;
  category?: 'block' | 'tool' | 'armor' | 'material';
}

export class Item {
  public readonly id: ResourceLocation;
  public readonly maxStackSize: number;
  public readonly displayName: string;
  public readonly category: 'block' | 'tool' | 'armor' | 'material';

  constructor(id: ResourceLocation | string, props: ItemProperties = {}) {
    this.id = typeof id === 'string' ? ResourceLocation.parse(id) : id;
    this.maxStackSize = props.maxStackSize ?? 64;
    this.displayName = props.displayName ?? this.id.path;
    this.category = props.category ?? 'material';
  }

  public getBlock(): Block | null {
    return null;
  }
}
