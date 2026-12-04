import {BlockPos} from '../../core/BlockPos.ts';
import {Axis} from '../../core/Direction.ts';
import {Blocks} from '../../world/level/block/Blocks.ts';
import {BlockStateProperties} from '../../world/level/block/state/properties/BlockStateProperties.ts';
import {Level} from '../../world/level/Level.ts';

export class ClientLevel extends Level {
  constructor() {
    super();
    this.generateDemoWorld();
  }

  public resetDemoWorld(): void {
    this.chunks.clear();
    this.generateDemoWorld();
    for (const chunk of this.chunks.values()) {
      chunk.markDirty();
      this.notifyChunkDirty(chunk.pos.key());
    }
  }

  private generateDemoWorld(): void {
    // 4x4 chunk area spanning x in [-32..31], z in [-32..31]
    for (let cx = -2; cx <= 1; cx++) {
      for (let cz = -2; cz <= 1; cz++) {
        this.getOrCreateChunk(cx, cz);
      }
    }

    const bedrock = Blocks.BEDROCK.defaultBlockState();
    const dirt = Blocks.DIRT.defaultBlockState();
    const grass = Blocks.GRASS_BLOCK.defaultBlockState();
    const grassSnowy = Blocks.GRASS_BLOCK.defaultBlockState().setValue(
      BlockStateProperties.SNOWY,
      true,
    );
    const cobblestone = Blocks.COBBLESTONE.defaultBlockState();
    const oakPlanks = Blocks.OAK_PLANKS.defaultBlockState();
    const oakLogY = Blocks.OAK_LOG.defaultBlockState().setValue(BlockStateProperties.AXIS, Axis.Y);
    const oakLogX = Blocks.OAK_LOG.defaultBlockState().setValue(BlockStateProperties.AXIS, Axis.X);
    const oakLogZ = Blocks.OAK_LOG.defaultBlockState().setValue(BlockStateProperties.AXIS, Axis.Z);
    const glass = Blocks.GLASS.defaultBlockState();
    const gravel = Blocks.GRAVEL.defaultBlockState();
    const clay = Blocks.CLAY.defaultBlockState();
    const farmlandDry = Blocks.FARMLAND.defaultBlockState().setValue(
      BlockStateProperties.MOISTURE,
      0,
    );
    const farmlandMoist = Blocks.FARMLAND.defaultBlockState().setValue(
      BlockStateProperties.MOISTURE,
      7,
    );
    const obsidian = Blocks.OBSIDIAN.defaultBlockState();

    // Base rolling terrain using deterministic height function
    for (let x = -32; x < 32; x++) {
      for (let z = -32; z < 32; z++) {
        const distFromCenter = Math.hypot(x, z);
        const hill =
          Math.sin(x * 0.14) * Math.cos(z * 0.14) * 2.2 +
          Math.sin((x + z) * 0.08) * 1.4;
        // Keep central plaza (-10..10) gently leveled around y=4 for easy walking & building
        const blend = Math.min(1, Math.max(0, (distFromCenter - 9) / 10));
        const surfaceY = Math.round(4 + Math.max(0, hill) * blend);

        this.setBlock(new BlockPos(x, 0, z), bedrock, false);
        for (let y = 1; y < surfaceY; y++) {
          this.setBlock(
            new BlockPos(x, y, z),
            y <= 2 && Math.abs(x + z) % 7 === 0 ? gravel : dirt,
            false,
          );
        }
        // High ridge peaks get snowy grass variant for BlockState demonstration
        const topState = surfaceY >= 7 ? grassSnowy : grass;
        this.setBlock(new BlockPos(x, surfaceY, z), topState, false);
      }
    }

    // Scenic gravel path from spawn (0, 5, 9) toward workshop pavilion
    for (let z = -2; z <= 10; z++) {
      for (let x = -1; x <= 1; x++) {
        if ((x + z) % 5 === 0 && z > 2) {
          this.setBlock(new BlockPos(x, 4, z), cobblestone, false);
        } else {
          this.setBlock(new BlockPos(x, 4, z), gravel, false);
        }
      }
    }

    // Clay riverbank & stone basin on the west side (-9..-5, -2..4)
    for (let x = -9; x <= -5; x++) {
      for (let z = -2; z <= 3; z++) {
        const isEdge = x === -9 || x === -5 || z === -2 || z === 3;
        this.setBlock(new BlockPos(x, 4, z), isEdge ? clay : gravel, false);
      }
    }

    // Farmland garden plot on the east side (3..8, -4..2) showing both dry & moist variants
    for (let x = 3; x <= 8; x++) {
      for (let z = -4; z <= 2; z++) {
        const border = x === 3 || x === 8 || z === -4 || z === 2;
        if (border) {
          const logVariant = x === 3 || x === 8 ? oakLogZ : oakLogX;
          this.setBlock(new BlockPos(x, 4, z), logVariant, false);
        } else {
          const isMoist = z >= -2 && z <= 0 && x >= 5 && x <= 6;
          this.setBlock(new BlockPos(x, 4, z), isMoist ? farmlandMoist : farmlandDry, false);
        }
      }
    }

    // Craftsman Pavilion / Sample Build at (-4..2, 5..9, -9..-3)
    for (let x = -4; x <= 2; x++) {
      for (let z = -9; z <= -3; z++) {
        this.setBlock(new BlockPos(x, 4, z), cobblestone, false);
      }
    }
    // Corner oak pillars
    for (const [px, pz] of [
      [-4, -9],
      [2, -9],
      [-4, -3],
      [2, -3],
    ]) {
      for (let y = 5; y <= 8; y++) {
        this.setBlock(new BlockPos(px, y, pz), oakLogY, false);
      }
    }
    // Walls with Oak Planks & Glass windows (leave front south entrance open at x = -1..0)
    for (let y = 5; y <= 7; y++) {
      for (let x = -3; x <= 1; x++) {
        this.setBlock(new BlockPos(x, y, -9), y === 6 && x >= -2 && x <= 0 ? glass : oakPlanks, false);
        if (x < -1 || x > 0 || y === 7) {
          this.setBlock(new BlockPos(x, y, -3), oakPlanks, false);
        }
      }
      for (let z = -8; z <= -4; z++) {
        const isWindow = y === 6 && z >= -7 && z <= -5;
        this.setBlock(new BlockPos(-4, y, z), isWindow ? glass : oakPlanks, false);
        this.setBlock(new BlockPos(2, y, z), isWindow ? glass : oakPlanks, false);
      }
    }
    // Horizontal beam & Obsidian accent pedestal inside
    for (let x = -4; x <= 2; x++) {
      this.setBlock(new BlockPos(x, 8, -9), oakLogX, false);
      this.setBlock(new BlockPos(x, 8, -3), oakLogX, false);
    }
    for (let z = -8; z <= -4; z++) {
      this.setBlock(new BlockPos(-4, 8, z), oakLogZ, false);
      this.setBlock(new BlockPos(2, 8, z), oakLogZ, false);
      for (let x = -3; x <= 1; x++) {
        this.setBlock(new BlockPos(x, 8, z), oakPlanks, false);
      }
    }
    this.setBlock(new BlockPos(-1, 5, -6), obsidian, false);
    this.setBlock(new BlockPos(-1, 6, -6), glass, false);

    // Timber log stack outside pavilion showing all 3 axis orientations (X, Y, Z)
    this.setBlock(new BlockPos(5, 5, 5), oakLogX, false);
    this.setBlock(new BlockPos(6, 5, 5), oakLogX, false);
    this.setBlock(new BlockPos(5, 5, 7), oakLogZ, false);
    this.setBlock(new BlockPos(5, 5, 8), oakLogZ, false);
    this.setBlock(new BlockPos(7, 5, 6), oakLogY, false);
    this.setBlock(new BlockPos(7, 6, 6), oakLogY, false);

    // Obsidian & Bedrock monument plinth on the northwest terrace
    for (let x = -8; x <= -6; x++) {
      for (let z = -8; z <= -6; z++) {
        this.setBlock(new BlockPos(x, 4, z), obsidian, false);
      }
    }
    this.setBlock(new BlockPos(-7, 5, -7), bedrock, false);
    this.setBlock(new BlockPos(-7, 6, -7), glass, false);
  }
}
