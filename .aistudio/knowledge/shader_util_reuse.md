# Shader, helper and utility reuse

## Shader infrastructure

Before shader work, inspect `withercore/client/shader/` in the current checkout. Determine which classes already own shader discovery/loading, registration, uniforms, lifecycle and render integration. Reuse or extend those classes before introducing any new shader manager or parallel pipeline.

Record the confirmed class names and responsibilities in this document only after verifying them in source. Do not assume the previous project snapshot still matches the checkout.

## Utilities and helpers are mandatory search targets

Before writing common functionality, search:
- `withercore/common/util/`
- `withercore/common/helper/`
- relevant shared packages such as `withercore/math/`, `withercore/client/` and existing resource/rendering helpers.

When an applicable helper exists, use it. If it lacks a needed capability, consider extending it in a backward-compatible way. If the functionality is reusable and has a clear responsibility, add a new helper in the appropriate Core package and make feature code use it.

## New reusable classes/functions

For each new shared utility, document:
- exact package and class;
- responsibility / non-responsibilities;
- public or protected API (verified signatures only);
- dependencies;
- intended callers/use cases;
- example usage;
- status (`Implemented`, `Planned`, `Proposed`).

Avoid duplicate methods and one-off copies of shared logic. Do not create speculative generic frameworks.
