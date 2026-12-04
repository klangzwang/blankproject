# Deferred Register classes as extension points

The project's Deferred Register classes are part of its architecture and should be considered for extension whenever a feature touches registration.

## Feature registration audit

For every registration-related task:
1. inspect current registration classes and concrete usage sites;
2. identify the required registered objects and dependencies;
3. check whether the registration API already supports linked/paired registration;
4. determine whether the existing API should be extended;
5. preserve registry keys, deferred suppliers/holders and registration order;
6. update the relevant init/registration class only within the approved scope;
7. verify that the resulting API is consistent with existing conventions.

## Block + BlockItem + BlockEntity example

When a block requires a BlockEntity, evaluate whether the project can offer a cohesive registration workflow that avoids separately forgetting the related BlockEntityType or BlockItem registration.

Possible design approaches to evaluate—not assumed existing APIs:
- a linked registration method on the existing block register;
- a small reusable helper composing existing Deferred Register instances;
- a typed registration result/holder grouping the related entries.

Choose only after inspecting the real registration implementation. Do not invent a drop-in method signature, duplicate the registration framework, or force unrelated registries into a single class.

## Acceptance criteria

- Existing registrations continue to work.
- New paired registration reduces repetitive/omissible boilerplate.
- Registration ownership and initialization order remain correct.
- The API is reusable for future content.
- Relevant knowledge and examples are updated when the reusable API changes.
