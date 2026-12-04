import {ResourceLocation} from '../../resources/ResourceLocation.ts';
import type {Item} from '../../world/item/Item.ts';
import type {Block} from '../../world/level/block/Block.ts';
import {Registry} from '../Registry.ts';

export class BuiltInRegistries {
  public static readonly BLOCK = new Registry<Block>(ResourceLocation.parse('minecraft:block'));
  public static readonly ITEM = new Registry<Item>(ResourceLocation.parse('minecraft:item'));
}
