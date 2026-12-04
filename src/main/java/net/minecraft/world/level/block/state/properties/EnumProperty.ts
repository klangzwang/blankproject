import {Property} from './Property.ts';

export class EnumProperty<T extends string> extends Property<T> {
  private readonly values: readonly T[];

  private constructor(name: string, values: readonly T[]) {
    super(name);
    this.values = [...values];
  }

  public static create<T extends string>(name: string, values: readonly T[]): EnumProperty<T> {
    return new EnumProperty<T>(name, values);
  }

  public override getPossibleValues(): readonly T[] {
    return this.values;
  }

  public override getNameForValue(value: T): string {
    return value;
  }

  public override parseValue(str: string): T | undefined {
    return this.values.find((v) => v === str);
  }
}
