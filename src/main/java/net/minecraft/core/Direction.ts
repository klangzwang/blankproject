export enum Axis {
  X = 'x',
  Y = 'y',
  Z = 'z',
}

export type DirectionName = 'down' | 'up' | 'north' | 'south' | 'west' | 'east';

export class Direction {
  public static readonly DOWN = new Direction('down', 0, -1, 0, Axis.Y, 1);
  public static readonly UP = new Direction('up', 0, 1, 0, Axis.Y, 0);
  public static readonly NORTH = new Direction('north', 0, 0, -1, Axis.Z, 3);
  public static readonly SOUTH = new Direction('south', 0, 0, 1, Axis.Z, 2);
  public static readonly WEST = new Direction('west', -1, 0, 0, Axis.X, 5);
  public static readonly EAST = new Direction('east', 1, 0, 0, Axis.X, 4);

  private static readonly ALL: readonly Direction[] = [
    Direction.DOWN,
    Direction.UP,
    Direction.NORTH,
    Direction.SOUTH,
    Direction.WEST,
    Direction.EAST,
  ];

  public readonly name: DirectionName;
  public readonly stepX: number;
  public readonly stepY: number;
  public readonly stepZ: number;
  public readonly axis: Axis;
  private readonly oppositeIndex: number;

  private constructor(
    name: DirectionName,
    stepX: number,
    stepY: number,
    stepZ: number,
    axis: Axis,
    oppositeIndex: number,
  ) {
    this.name = name;
    this.stepX = stepX;
    this.stepY = stepY;
    this.stepZ = stepZ;
    this.axis = axis;
    this.oppositeIndex = oppositeIndex;
  }

  public static values(): readonly Direction[] {
    return Direction.ALL;
  }

  public static byName(name: string): Direction | undefined {
    return Direction.ALL.find((d) => d.name === name.toLowerCase());
  }

  public static fromNormal(nx: number, ny: number, nz: number): Direction {
    if (Math.abs(nx) >= Math.abs(ny) && Math.abs(nx) >= Math.abs(nz)) {
      return nx >= 0 ? Direction.EAST : Direction.WEST;
    }
    if (Math.abs(ny) >= Math.abs(nx) && Math.abs(ny) >= Math.abs(nz)) {
      return ny >= 0 ? Direction.UP : Direction.DOWN;
    }
    return nz >= 0 ? Direction.SOUTH : Direction.NORTH;
  }

  public getOpposite(): Direction {
    return Direction.ALL[this.oppositeIndex];
  }

  public getAxis(): Axis {
    return this.axis;
  }

  public toString(): string {
    return this.name;
  }
}
