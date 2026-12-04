import {Axis} from '../../../../../core/Direction.ts';
import {BooleanProperty} from './BooleanProperty.ts';
import {EnumProperty} from './EnumProperty.ts';
import {IntegerProperty} from './IntegerProperty.ts';

export class BlockStateProperties {
  public static readonly SNOWY = BooleanProperty.create('snowy');
  public static readonly MOISTURE = IntegerProperty.create('moisture', 0, 7);
  public static readonly AXIS = EnumProperty.create<Axis>('axis', [Axis.X, Axis.Y, Axis.Z]);
}
