import {ResourceLocation} from '../../../resources/ResourceLocation.ts';
import type {BlockState} from '../../../world/level/block/state/BlockState.ts';
import type {AssetManager} from '../AssetManager.ts';

export interface BlockStateVariant {
  model: string;
  x?: number;
  y?: number;
  uvlock?: boolean;
  weight?: number;
}

export interface BlockStateJson {
  variants?: Record<string, BlockStateVariant | BlockStateVariant[]>;
}

export interface ResolvedBlockVariant {
  model: ResourceLocation;
  x: number;
  y: number;
  uvlock: boolean;
}

export class BlockStateLoader {
  private readonly assets: AssetManager;
  private readonly cache = new Map<string, Promise<BlockStateJson>>();

  constructor(assets: AssetManager) {
    this.assets = assets;
  }

  public async loadBlockStateJson(blockId: ResourceLocation): Promise<BlockStateJson> {
    const key = blockId.toString();
    let cached = this.cache.get(key);
    if (!cached) {
      const url = blockId.toAssetUrl('blockstates', '.json');
      cached = this.assets.fetchJson<BlockStateJson>(url);
      this.cache.set(key, cached);
    }
    return cached;
  }

  public async resolveVariant(
    state: BlockState,
    x = 0,
    y = 0,
    z = 0,
  ): Promise<ResolvedBlockVariant> {
    const json = await this.loadBlockStateJson(state.getBlockId());
    if (!json.variants) {
      throw new Error(`Blockstate ${state.getBlockId().toString()} has no variants`);
    }

    const exactKey = state.getVariantKey();
    let entry = json.variants[exactKey];
    if (!entry) {
      for (const [k, v] of Object.entries(json.variants)) {
        if (state.matchesVariantString(k)) {
          entry = v;
          break;
        }
      }
    }
    if (!entry) {
      entry = json.variants[''];
    }
    if (!entry) {
      const firstKey = Object.keys(json.variants)[0];
      entry = json.variants[firstKey];
    }

    let chosen: BlockStateVariant;
    if (Array.isArray(entry)) {
      const idx = this.hashCoords(x, y, z, entry.length);
      chosen = entry[idx];
    } else {
      chosen = entry;
    }

    return {
      model: ResourceLocation.parse(chosen.model),
      x: chosen.x ?? 0,
      y: chosen.y ?? 0,
      uvlock: chosen.uvlock ?? false,
    };
  }

  private hashCoords(x: number, y: number, z: number, modulo: number): number {
    if (modulo <= 1) return 0;
    if (x === 0 && y === 0 && z === 0) return 0;
    let h = Math.imul(x, 3129871) ^ Math.imul(z, 116129781) ^ Math.imul(y, 42317861);
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    return Math.abs(h) % modulo;
  }
}
