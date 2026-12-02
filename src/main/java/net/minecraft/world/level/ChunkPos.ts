export class ChunkPos {
  public readonly x: number;
  public readonly z: number;

  constructor(x: number, z: number) {
    this.x = Math.floor(x);
    this.z = Math.floor(z);
  }

  public static fromBlockCoords(blockX: number, blockZ: number): ChunkPos {
    return new ChunkPos(Math.floor(blockX / 16), Math.floor(blockZ / 16));
  }

  public getMinBlockX(): number {
    return this.x * 16;
  }

  public getMinBlockZ(): number {
    return this.z * 16;
  }

  public key(): string {
    return `${this.x},${this.z}`;
  }
}
