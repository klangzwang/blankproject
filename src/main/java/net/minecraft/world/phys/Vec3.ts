export class Vec3 {
  public static readonly ZERO = new Vec3(0, 0, 0);

  public readonly x: number;
  public readonly y: number;
  public readonly z: number;

  constructor(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  public add(x: number, y: number, z: number): Vec3 {
    return new Vec3(this.x + x, this.y + y, this.z + z);
  }

  public addVec(other: Vec3): Vec3 {
    return new Vec3(this.x + other.x, this.y + other.y, this.z + other.z);
  }

  public subtract(other: Vec3): Vec3 {
    return new Vec3(this.x - other.x, this.y - other.y, this.z - other.z);
  }

  public scale(factor: number): Vec3 {
    return new Vec3(this.x * factor, this.y * factor, this.z * factor);
  }

  public length(): number {
    return Math.hypot(this.x, this.y, this.z);
  }

  public normalize(): Vec3 {
    const len = this.length();
    if (len < 1e-8) return Vec3.ZERO;
    return new Vec3(this.x / len, this.y / len, this.z / len);
  }

  public distanceTo(other: Vec3): number {
    return Math.hypot(this.x - other.x, this.y - other.y, this.z - other.z);
  }
}
