import {Vec3} from './Vec3.ts';

export enum HitResultType {
  MISS = 'MISS',
  BLOCK = 'BLOCK',
  ENTITY = 'ENTITY',
}

export abstract class HitResult {
  public readonly location: Vec3;

  protected constructor(location: Vec3) {
    this.location = location;
  }

  public abstract getType(): HitResultType;
}
