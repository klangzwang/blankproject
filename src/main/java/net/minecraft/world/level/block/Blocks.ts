import {Axis} from '../../../core/Direction.ts';
import {BuiltInRegistries} from '../../../core/registries/BuiltInRegistries.ts';
import {ResourceLocation} from '../../../resources/ResourceLocation.ts';
import {Block} from './Block.ts';
import type {BlockProperties} from './state/BlockBehaviour.ts';
import type {BlockState} from './state/BlockState.ts';
import {BlockStateProperties} from './state/properties/BlockStateProperties.ts';
import type {Property, PropertyValue} from './state/properties/Property.ts';

function registerBlock(
  name: string,
  props: BlockProperties,
  stateProps: Array<Property<PropertyValue>> = [],
  defaultFn?: (state: BlockState) => BlockState,
): Block {
  const block = new Block(
    ResourceLocation.fromNamespaceAndPath('minecraft', name),
    props,
    stateProps,
    defaultFn,
  );
  BuiltInRegistries.BLOCK.register(block.id, block);
  return block;
}

export class Blocks {
  public static readonly AIR = registerBlock('air', {
    isAir: true,
    canOcclude: false,
    breakable: false,
    displayName: 'Air',
  });

  public static readonly GRASS_BLOCK = registerBlock(
    'grass_block',
    {
      displayName: 'Grass Block',
      biomeGrassTint: 0x7cbd6b,
    },
    [BlockStateProperties.SNOWY as Property<PropertyValue>],
    (state: ReturnType<Block['defaultBlockState']>) =>
      state.setValue(BlockStateProperties.SNOWY, false),
  );

  public static readonly DIRT = registerBlock('dirt', {
    displayName: 'Dirt',
  });

  public static readonly COBBLESTONE = registerBlock('cobblestone', {
    displayName: 'Cobblestone',
  });

  public static readonly OAK_PLANKS = registerBlock('oak_planks', {
    displayName: 'Oak Planks',
  });

  public static readonly OAK_LOG = registerBlock(
    'oak_log',
    {
      displayName: 'Oak Log',
    },
    [BlockStateProperties.AXIS as Property<PropertyValue>],
    (state: ReturnType<Block['defaultBlockState']>) =>
      state.setValue(BlockStateProperties.AXIS, Axis.Y),
  );

  public static readonly GLASS = registerBlock('glass', {
    displayName: 'Glass',
    canOcclude: false,
    cutout: true,
    transparent: true,
  });

  public static readonly GRAVEL = registerBlock('gravel', {
    displayName: 'Gravel',
  });

  public static readonly CLAY = registerBlock('clay', {
    displayName: 'Clay',
  });

  public static readonly FARMLAND = registerBlock(
    'farmland',
    {
      displayName: 'Farmland',
      canOcclude: false,
      blockHeight: 15 / 16,
    },
    [BlockStateProperties.MOISTURE as Property<PropertyValue>],
    (state: ReturnType<Block['defaultBlockState']>) =>
      state.setValue(BlockStateProperties.MOISTURE, 0),
  );

  public static readonly OBSIDIAN = registerBlock('obsidian', {
    displayName: 'Obsidian',
  });

  public static readonly BEDROCK = registerBlock('bedrock', {
    displayName: 'Bedrock',
    breakable: false,
  });

  public static getPlaceableBlocks(): Block[] {
    return BuiltInRegistries.BLOCK.values().filter((b) => !b.isAir);
  }
}
