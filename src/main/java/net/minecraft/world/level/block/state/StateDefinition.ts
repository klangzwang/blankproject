import {BlockState} from './BlockState.ts';
import type {Block} from '../Block.ts';
import type {Property, PropertyValue} from './properties/Property.ts';

export class StateDefinition {
  public readonly owner: Block;
  public readonly properties: readonly Property<PropertyValue>[];
  public readonly states: readonly BlockState[];
  private readonly byKey = new Map<string, BlockState>();

  constructor(owner: Block, properties: Array<Property<PropertyValue>>) {
    this.owner = owner;
    this.properties = [...properties];

    const combinations: Array<Map<Property<PropertyValue>, PropertyValue>> = [new Map()];
    for (const prop of this.properties) {
      const next: Array<Map<Property<PropertyValue>, PropertyValue>> = [];
      for (const base of combinations) {
        for (const val of prop.getPossibleValues()) {
          const copy = new Map(base);
          copy.set(prop, val);
          next.push(copy);
        }
      }
      combinations.length = 0;
      combinations.push(...next);
    }

    const builtStates: BlockState[] = [];
    for (const map of combinations) {
      const state = new BlockState(owner, map);
      builtStates.push(state);
      this.byKey.set(state.getVariantKey(), state);
    }
    for (const s of builtStates) {
      s.attachStateTable(this.byKey);
    }
    this.states = builtStates;
  }

  public any(): BlockState {
    return this.states[0];
  }

  public getPossibleStates(): readonly BlockState[] {
    return this.states;
  }
}
