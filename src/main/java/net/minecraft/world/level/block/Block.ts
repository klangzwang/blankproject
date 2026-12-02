import {ResourceLocation} from '../../../resources/ResourceLocation.ts';
import {BlockBehaviour, type BlockProperties} from './state/BlockBehaviour.ts';
import type {BlockState} from './state/BlockState.ts';
import {StateDefinition} from './state/StateDefinition.ts';
import type {Property, PropertyValue} from './state/properties/Property.ts';

export class Block extends BlockBehaviour {
  public readonly id: ResourceLocation;
  public readonly stateDefinition: StateDefinition;
  private defaultState: BlockState;

  constructor(
    id: ResourceLocation | string,
    props: BlockProperties = {},
    properties: Array<Property<PropertyValue>> = [],
    defaultOverrides?: (state: BlockState) => BlockState,
  ) {
    const loc = typeof id === 'string' ? ResourceLocation.parse(id) : id;
    super(loc.path, props);
    this.id = loc;
    this.stateDefinition = new StateDefinition(this, properties);
    const base = this.stateDefinition.any();
    this.defaultState = defaultOverrides ? defaultOverrides(base) : base;
  }

  public defaultBlockState(): BlockState {
    return this.defaultState;
  }

  public getStateDefinition(): StateDefinition {
    return this.stateDefinition;
  }
}
