import {ResourceLocation} from '../resources/ResourceLocation.ts';

export class Registry<T> {
  public readonly key: ResourceLocation;
  private readonly byId = new Map<string, T>();
  private readonly reverse = new Map<T, ResourceLocation>();

  constructor(key: ResourceLocation) {
    this.key = key;
  }

  public register(id: ResourceLocation | string, value: T): T {
    const loc = typeof id === 'string' ? ResourceLocation.parse(id) : id;
    const keyStr = loc.toString();
    this.byId.set(keyStr, value);
    this.reverse.set(value, loc);
    return value;
  }

  public get(id: ResourceLocation | string): T | undefined {
    const loc = typeof id === 'string' ? ResourceLocation.parse(id) : id;
    return this.byId.get(loc.toString());
  }

  public getKey(value: T): ResourceLocation | undefined {
    return this.reverse.get(value);
  }

  public keys(): ResourceLocation[] {
    return Array.from(this.byId.keys()).map((k) => ResourceLocation.parse(k));
  }

  public values(): T[] {
    return Array.from(this.byId.values());
  }

  public entries(): Array<[ResourceLocation, T]> {
    return Array.from(this.byId.entries()).map(([k, v]) => [ResourceLocation.parse(k), v]);
  }
}
