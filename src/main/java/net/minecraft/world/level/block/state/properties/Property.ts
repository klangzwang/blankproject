export type PropertyValue = string | number | boolean;

export abstract class Property<T extends PropertyValue> {
  public readonly name: string;

  protected constructor(name: string) {
    this.name = name;
  }

  public getName(): string {
    return this.name;
  }

  public abstract getPossibleValues(): readonly T[];

  public abstract getNameForValue(value: T): string;

  public abstract parseValue(str: string): T | undefined;
}
