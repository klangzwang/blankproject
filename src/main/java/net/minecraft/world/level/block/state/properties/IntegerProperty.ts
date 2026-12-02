import {Property} from './Property.ts';

export class IntegerProperty extends Property<number> {
  public readonly min: number;
  public readonly max: number;
  private readonly values: readonly number[];

  private constructor(name: string, min: number, max: number) {
    super(name);
    this.min = min;
    this.max = max;
    const list: number[] = [];
    for (let i = min; i <= max; i++) {
      list.push(i);
    }
    this.values = list;
  }

  public static create(name: string, min: number, max: number): IntegerProperty {
    return new IntegerProperty(name, min, max);
  }

  public override getPossibleValues(): readonly number[] {
    return this.values;
  }

  public override getNameForValue(value: number): string {
    return String(value);
  }

  public override parseValue(str: string): number | undefined {
    const n = Number(str);
    if (Number.isInteger(n) && n >= this.min && n <= this.max) {
      return n;
    }
    return undefined;
  }
}
