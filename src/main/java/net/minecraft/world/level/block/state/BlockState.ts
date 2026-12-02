import {ResourceLocation} from '../../../../resources/ResourceLocation.ts';
import {AABB} from '../../../phys/AABB.ts';
import type {Block} from '../Block.ts';
import type {Property, PropertyValue} from './properties/Property.ts';

export class BlockState {
  public readonly block: Block;
  private readonly values: ReadonlyMap<Property<PropertyValue>, PropertyValue>;
  private readonly variantKey: string;
  private neighbors?: Map<string, BlockState>;

  constructor(
    block: Block,
    values: ReadonlyMap<Property<PropertyValue>, PropertyValue>,
  ) {
    this.block = block;
    this.values = values;

    if (values.size === 0) {
      this.variantKey = '';
    } else {
      const entries = Array.from(values.entries())
        .map(([prop, val]) => `${prop.getName()}=${prop.getNameForValue(val)}`)
        .sort();
      this.variantKey = entries.join(',');
    }
  }

  public attachStateTable(table: Map<string, BlockState>): void {
    this.neighbors = table;
  }

  public getBlock(): Block {
    return this.block;
  }

  public getBlockId(): ResourceLocation {
    return this.block.id;
  }

  public getProperties(): Property<PropertyValue>[] {
    return Array.from(this.values.keys());
  }

  public getValues(): ReadonlyMap<Property<PropertyValue>, PropertyValue> {
    return this.values;
  }

  public getValue<T extends PropertyValue>(property: Property<T>): T {
    const val = this.values.get(property as Property<PropertyValue>);
    if (val === undefined) {
      throw new Error(`Property ${property.getName()} does not exist on ${this.block.id.toString()}`);
    }
    return val as T;
  }

  public setValue<T extends PropertyValue>(property: Property<T>, value: T): BlockState {
    if (!this.values.has(property as Property<PropertyValue>)) {
      return this;
    }
    const nextMap = new Map(this.values);
    nextMap.set(property as Property<PropertyValue>, value);
    const key = BlockState.computeKey(nextMap);
    return this.neighbors?.get(key) ?? this;
  }

  public getVariantKey(): string {
    return this.variantKey;
  }

  public isAir(): boolean {
    return this.block.isAir;
  }

  public canOcclude(): boolean {
    return this.block.canOcclude;
  }

  public getCollisionBounds(x: number, y: number, z: number): AABB | null {
    if (this.isAir()) return null;
    return new AABB(x, y, z, x + 1, y + this.block.blockHeight, z + 1);
  }

  public matchesVariantString(variantSpec: string): boolean {
    if (!variantSpec) return true;
    const parts = variantSpec.split(',').map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      const eqIdx = part.indexOf('=');
      if (eqIdx === -1) continue;
      const k = part.slice(0, eqIdx).trim();
      const v = part.slice(eqIdx + 1).trim();
      let matched = false;
      for (const [prop, val] of this.values.entries()) {
        if (prop.getName() === k && prop.getNameForValue(val) === v) {
          matched = true;
          break;
        }
      }
      if (!matched) return false;
    }
    return true;
  }

  public static computeKey(values: ReadonlyMap<Property<PropertyValue>, PropertyValue>): string {
    if (values.size === 0) return '';
    return Array.from(values.entries())
      .map(([prop, val]) => `${prop.getName()}=${prop.getNameForValue(val)}`)
      .sort()
      .join(',');
  }

  public toString(): string {
    const id = this.block.id.toString();
    return this.variantKey ? `${id}[${this.variantKey}]` : id;
  }
}
