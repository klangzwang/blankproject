import {Blocks} from '../block/Blocks.ts';
import type {BlockState} from '../block/state/BlockState.ts';
import {ChunkPos} from '../ChunkPos.ts';

export class LevelChunk {
  public static readonly WIDTH = 16;
  public static readonly HEIGHT = 64;

  public readonly pos: ChunkPos;
  private readonly blocks: BlockState[];
  private dirty = true;

  constructor(pos: ChunkPos) {
    this.pos = pos;
    const total = LevelChunk.WIDTH * LevelChunk.HEIGHT * LevelChunk.WIDTH;
    const air = Blocks.AIR.defaultBlockState();
    this.blocks = new Array<BlockState>(total).fill(air);
  }

  private index(localX: number, y: number, localZ: number): number {
    return (y * LevelChunk.WIDTH + localZ) * LevelChunk.WIDTH + localX;
  }

  public getBlockState(localX: number, y: number, localZ: number): BlockState {
    if (
      localX < 0 ||
      localX >= LevelChunk.WIDTH ||
      localZ < 0 ||
      localZ >= LevelChunk.WIDTH ||
      y < 0 ||
      y >= LevelChunk.HEIGHT
    ) {
      return Blocks.AIR.defaultBlockState();
    }
    return this.blocks[this.index(localX, y, localZ)];
  }

  public setBlockState(localX: number, y: number, localZ: number, state: BlockState): boolean {
    if (
      localX < 0 ||
      localX >= LevelChunk.WIDTH ||
      localZ < 0 ||
      localZ >= LevelChunk.WIDTH ||
      y < 0 ||
      y >= LevelChunk.HEIGHT
    ) {
      return false;
    }
    const idx = this.index(localX, y, localZ);
    if (this.blocks[idx] === state) {
      return false;
    }
    this.blocks[idx] = state;
    this.dirty = true;
    return true;
  }

  public isDirty(): boolean {
    return this.dirty;
  }

  public markDirty(): void {
    this.dirty = true;
  }

  public clearDirty(): void {
    this.dirty = false;
  }
}
