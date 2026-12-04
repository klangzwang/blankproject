import {Direction} from './Direction.ts';

export class BlockPos {
  public readonly x: number;
  public readonly y: number;
  public readonly z: number;

  constructor(x: number, y: number, z: number) {
    this.x = Math.floor(x);
    this.y = Math.floor(y);
    this.z = Math.floor(z);
  }

  public offset(dx: number, dy: number, dz: number): BlockPos {
    return new BlockPos(this.x + dx, this.y + dy, this.z + dz);
  }

  public relative(direction: Direction, distance = 1): BlockPos {
    return new BlockPos(
      this.x + direction.stepX * distance,
      this.y + direction.stepY * distance,
      this.z + direction.stepZ * distance,
    );
  }

  public above(distance = 1): BlockPos {
    return new BlockPos(this.x, this.y + distance, this.z);
  }

  public below(distance = 1): BlockPos {
    return new BlockPos(this.x, this.y - distance, this.z);
  }

  public key(): string {
    return `${this.x},${this.y},${this.z}`;
  }

  public equals(other: BlockPos | null | undefined): boolean {
    if (!other) return false;
    return this.x === other.x && this.y === other.y && this.z === other.z;
  }

  public toString(): string {
    return `(${this.x}, ${this.y}, ${this.z})`;
  }
}
