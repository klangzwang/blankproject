import {BlockPos} from '../../core/BlockPos.ts';
import {Direction} from '../../core/Direction.ts';
import {AABB} from '../phys/AABB.ts';
import {BlockHitResult} from '../phys/BlockHitResult.ts';
import {Vec3} from '../phys/Vec3.ts';
import {Blocks} from './block/Blocks.ts';
import type {BlockState} from './block/state/BlockState.ts';
import {ChunkPos} from './ChunkPos.ts';
import {LevelChunk} from './chunk/LevelChunk.ts';

export type ChunkChangeListener = (chunkKey: string) => void;

export class Level {
  protected readonly chunks = new Map<string, LevelChunk>();
  private readonly chunkListeners = new Set<ChunkChangeListener>();

  public addChunkListener(listener: ChunkChangeListener): () => void {
    this.chunkListeners.add(listener);
    return () => this.chunkListeners.delete(listener);
  }

  protected notifyChunkDirty(chunkKey: string): void {
    for (const listener of this.chunkListeners) {
      listener(chunkKey);
    }
  }

  public getOrCreateChunk(chunkX: number, chunkZ: number): LevelChunk {
    const pos = new ChunkPos(chunkX, chunkZ);
    const key = pos.key();
    let chunk = this.chunks.get(key);
    if (!chunk) {
      chunk = new LevelChunk(pos);
      this.chunks.set(key, chunk);
    }
    return chunk;
  }

  public getChunk(chunkX: number, chunkZ: number): LevelChunk | undefined {
    return this.chunks.get(`${chunkX},${chunkZ}`);
  }

  public getChunks(): LevelChunk[] {
    return Array.from(this.chunks.values());
  }

  public getBlockState(pos: BlockPos): BlockState {
    return this.getBlockStateXYZ(pos.x, pos.y, pos.z);
  }

  public getBlockStateXYZ(x: number, y: number, z: number): BlockState {
    if (y < 0 || y >= LevelChunk.HEIGHT) {
      return Blocks.AIR.defaultBlockState();
    }
    const cx = Math.floor(x / LevelChunk.WIDTH);
    const cz = Math.floor(z / LevelChunk.WIDTH);
    const chunk = this.getChunk(cx, cz);
    if (!chunk) {
      return Blocks.AIR.defaultBlockState();
    }
    const lx = ((x % LevelChunk.WIDTH) + LevelChunk.WIDTH) % LevelChunk.WIDTH;
    const lz = ((z % LevelChunk.WIDTH) + LevelChunk.WIDTH) % LevelChunk.WIDTH;
    return chunk.getBlockState(lx, y, lz);
  }

  public setBlock(pos: BlockPos, state: BlockState, notify = true): boolean {
    if (pos.y < 0 || pos.y >= LevelChunk.HEIGHT) {
      return false;
    }
    const cx = Math.floor(pos.x / LevelChunk.WIDTH);
    const cz = Math.floor(pos.z / LevelChunk.WIDTH);
    const chunk = this.getOrCreateChunk(cx, cz);
    const lx = ((pos.x % LevelChunk.WIDTH) + LevelChunk.WIDTH) % LevelChunk.WIDTH;
    const lz = ((pos.z % LevelChunk.WIDTH) + LevelChunk.WIDTH) % LevelChunk.WIDTH;

    const changed = chunk.setBlockState(lx, pos.y, lz, state);
    if (!changed) return false;

    if (notify) {
      this.notifyChunkDirty(chunk.pos.key());
      // Mark neighboring chunks dirty if block sits on chunk boundary (for face culling)
      if (lx === 0) this.markExistingDirty(cx - 1, cz);
      if (lx === LevelChunk.WIDTH - 1) this.markExistingDirty(cx + 1, cz);
      if (lz === 0) this.markExistingDirty(cx, cz - 1);
      if (lz === LevelChunk.WIDTH - 1) this.markExistingDirty(cx, cz + 1);
    }
    return true;
  }

  private markExistingDirty(cx: number, cz: number): void {
    const c = this.getChunk(cx, cz);
    if (c) {
      c.markDirty();
      this.notifyChunkDirty(c.pos.key());
    }
  }

  public getCollisions(box: AABB): AABB[] {
    const minX = Math.floor(box.minX);
    const maxX = Math.floor(box.maxX);
    const minY = Math.floor(box.minY);
    const maxY = Math.floor(box.maxY);
    const minZ = Math.floor(box.minZ);
    const maxZ = Math.floor(box.maxZ);

    const out: AABB[] = [];
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          const state = this.getBlockStateXYZ(x, y, z);
          const bounds = state.getCollisionBounds(x, y, z);
          if (bounds && bounds.intersects(box)) {
            out.push(bounds);
          }
        }
      }
    }
    return out;
  }

  /**
   * Exact 3D DDA voxel raycast (Amanatides-Woo) from origin along dir up to maxDistance.
   */
  public clip(origin: Vec3, dir: Vec3, maxDistance = 6.5): BlockHitResult {
    const norm = dir.normalize();
    if (norm.length() < 1e-6) {
      return BlockHitResult.missed(origin, Direction.UP, new BlockPos(0, 0, 0));
    }

    let bx = Math.floor(origin.x);
    let by = Math.floor(origin.y);
    let bz = Math.floor(origin.z);

    const stepX = norm.x > 0 ? 1 : -1;
    const stepY = norm.y > 0 ? 1 : -1;
    const stepZ = norm.z > 0 ? 1 : -1;

    const tDeltaX = Math.abs(norm.x) > 1e-7 ? Math.abs(1 / norm.x) : 1e9;
    const tDeltaY = Math.abs(norm.y) > 1e-7 ? Math.abs(1 / norm.y) : 1e9;
    const tDeltaZ = Math.abs(norm.z) > 1e-7 ? Math.abs(1 / norm.z) : 1e9;

    let tMaxX =
      Math.abs(norm.x) > 1e-7
        ? ((norm.x > 0 ? bx + 1 - origin.x : origin.x - bx) * tDeltaX)
        : 1e9;
    let tMaxY =
      Math.abs(norm.y) > 1e-7
        ? ((norm.y > 0 ? by + 1 - origin.y : origin.y - by) * tDeltaY)
        : 1e9;
    let tMaxZ =
      Math.abs(norm.z) > 1e-7
        ? ((norm.z > 0 ? bz + 1 - origin.z : origin.z - bz) * tDeltaZ)
        : 1e9;

    let hitDir = Direction.UP;
    let t = 0;

    for (let step = 0; step < 128; step++) {
      const state = this.getBlockStateXYZ(bx, by, bz);
      if (!state.isAir()) {
        const hitPos = origin.add(norm.x * t, norm.y * t, norm.z * t);
        if (hitPos.y <= by + state.block.blockHeight + 0.001) {
          return new BlockHitResult(hitPos, hitDir, new BlockPos(bx, by, bz), false);
        }
      }

      if (tMaxX < tMaxY) {
        if (tMaxX < tMaxZ) {
          t = tMaxX;
          bx += stepX;
          tMaxX += tDeltaX;
          hitDir = stepX > 0 ? Direction.WEST : Direction.EAST;
        } else {
          t = tMaxZ;
          bz += stepZ;
          tMaxZ += tDeltaZ;
          hitDir = stepZ > 0 ? Direction.NORTH : Direction.SOUTH;
        }
      } else {
        if (tMaxY < tMaxZ) {
          t = tMaxY;
          by += stepY;
          tMaxY += tDeltaY;
          hitDir = stepY > 0 ? Direction.DOWN : Direction.UP;
        } else {
          t = tMaxZ;
          bz += stepZ;
          tMaxZ += tDeltaZ;
          hitDir = stepZ > 0 ? Direction.NORTH : Direction.SOUTH;
        }
      }

      if (t > maxDistance) break;
    }

    const endLoc = origin.add(norm.x * maxDistance, norm.y * maxDistance, norm.z * maxDistance);
    return BlockHitResult.missed(endLoc, Direction.UP, new BlockPos(bx, by, bz));
  }
}
