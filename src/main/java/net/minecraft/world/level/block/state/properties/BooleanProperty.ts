import {Property} from './Property.ts';

export class BooleanProperty extends Property<boolean> {
  private static readonly VALUES: readonly boolean[] = [true, false];

  private constructor(name: string) {
    super(name);
  }

  public static create(name: string): BooleanProperty {
    return new BooleanProperty(name);
  }

  public override getPossibleValues(): readonly boolean[] {
    return BooleanProperty.VALUES;
  }

  public override getNameForValue(value: boolean): string {
    return value ? 'true' : 'false';
  }

  public override parseValue(str: string): boolean | undefined {
    if (str === 'true') return true;
    if (str === 'false') return false;
    return undefined;
  }
}
