import {BlockPos} from '../../core/BlockPos.ts';
import {Direction} from '../../core/Direction.ts';
import {HitResult, HitResultType} from './HitResult.ts';
import {Vec3} from './Vec3.ts';

export class BlockHitResult extends HitResult {
  public readonly blockPos: BlockPos;
  public readonly direction: Direction;
  private readonly miss: boolean;

  constructor(location: Vec3, direction: Direction, blockPos: BlockPos, miss = false) {
    super(location);
    this.direction = direction;
    this.blockPos = blockPos;
    this.miss = miss;
  }

  public static missed(location: Vec3, direction: Direction, blockPos: BlockPos): BlockHitResult {
    return new BlockHitResult(location, direction, blockPos, true);
  }

  public override getType(): HitResultType {
    return this.miss ? HitResultType.MISS : HitResultType.BLOCK;
  }

  public getBlockPos(): BlockPos {
    return this.blockPos;
  }

  public getDirection(): Direction {
    return this.direction;
  }
}
