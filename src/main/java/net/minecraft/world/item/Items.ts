import {BuiltInRegistries} from '../../core/registries/BuiltInRegistries.ts';
import {ResourceLocation} from '../../resources/ResourceLocation.ts';
import {Blocks} from '../level/block/Blocks.ts';
import type {Block} from '../level/block/Block.ts';
import {BlockItem} from './BlockItem.ts';
import {Item, type ItemProperties} from './Item.ts';

function registerItem(name: string, props: ItemProperties): Item {
  const item = new Item(ResourceLocation.fromNamespaceAndPath('minecraft', name), props);
  BuiltInRegistries.ITEM.register(item.id, item);
  return item;
}

function registerBlockItem(block: Block): BlockItem {
  const item = new BlockItem(block);
  BuiltInRegistries.ITEM.register(item.id, item);
  return item;
}

export class Items {
  // Block items backed by assets/minecraft/blockstates/*.json
  public static readonly GRASS_BLOCK = registerBlockItem(Blocks.GRASS_BLOCK);
  public static readonly DIRT = registerBlockItem(Blocks.DIRT);
  public static readonly COBBLESTONE = registerBlockItem(Blocks.COBBLESTONE);
  public static readonly OAK_PLANKS = registerBlockItem(Blocks.OAK_PLANKS);
  public static readonly OAK_LOG = registerBlockItem(Blocks.OAK_LOG);
  public static readonly GLASS = registerBlockItem(Blocks.GLASS);
  public static readonly GRAVEL = registerBlockItem(Blocks.GRAVEL);
  public static readonly CLAY = registerBlockItem(Blocks.CLAY);
  public static readonly FARMLAND = registerBlockItem(Blocks.FARMLAND);
  public static readonly OBSIDIAN = registerBlockItem(Blocks.OBSIDIAN);
  public static readonly BEDROCK = registerBlockItem(Blocks.BEDROCK);

  // Standalone items backed by assets/minecraft/models/item/*.json
  public static readonly IRON_PICKAXE = registerItem('iron_pickaxe', {
    displayName: 'Iron Pickaxe',
    maxStackSize: 1,
    category: 'tool',
  });
  public static readonly IRON_AXE = registerItem('iron_axe', {
    displayName: 'Iron Axe',
    maxStackSize: 1,
    category: 'tool',
  });
  public static readonly IRON_SHOVEL = registerItem('iron_shovel', {
    displayName: 'Iron Shovel',
    maxStackSize: 1,
    category: 'tool',
  });
  public static readonly IRON_HOE = registerItem('iron_hoe', {
    displayName: 'Iron Hoe',
    maxStackSize: 1,
    category: 'tool',
  });
  public static readonly IRON_SWORD = registerItem('iron_sword', {
    displayName: 'Iron Sword',
    maxStackSize: 1,
    category: 'tool',
  });
  public static readonly IRON_INGOT = registerItem('iron_ingot', {
    displayName: 'Iron Ingot',
    category: 'material',
  });
  public static readonly IRON_NUGGET = registerItem('iron_nugget', {
    displayName: 'Iron Nugget',
    category: 'material',
  });
  public static readonly IRON_HELMET = registerItem('iron_helmet', {
    displayName: 'Iron Helmet',
    maxStackSize: 1,
    category: 'armor',
  });
  public static readonly IRON_CHESTPLATE = registerItem('iron_chestplate', {
    displayName: 'Iron Chestplate',
    maxStackSize: 1,
    category: 'armor',
  });
  public static readonly IRON_LEGGINGS = registerItem('iron_leggings', {
    displayName: 'Iron Leggings',
    maxStackSize: 1,
    category: 'armor',
  });
  public static readonly IRON_BOOTS = registerItem('iron_boots', {
    displayName: 'Iron Boots',
    maxStackSize: 1,
    category: 'armor',
  });
  public static readonly IRON_DOOR = registerItem('iron_door', {
    displayName: 'Iron Door',
    category: 'material',
  });
  public static readonly IRON_HORSE_ARMOR = registerItem('iron_horse_armor', {
    displayName: 'Iron Horse Armor',
    maxStackSize: 1,
    category: 'armor',
  });

  public static getAllRegistered(): Item[] {
    return BuiltInRegistries.ITEM.values();
  }
}
