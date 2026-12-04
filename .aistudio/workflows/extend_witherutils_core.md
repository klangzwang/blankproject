# Workflow: extend and maintain WitherCore (future Java phase only)

**DEFERRED. Do not execute unless the user explicitly resumes Java mod development and approves a concrete scope.**

When later authorized:
1. Confirm explicit authorization to work on WitherUtils Java release code.
2. Inspect the current source tree and identify the target feature.
3. Search `withercore/common/registration/`, `common/util/`, `common/helper/`, `client/shader/`, abstract/base classes and relevant adjacent packages.
4. Build a short reuse map: existing classes, available methods, extension opportunities and gaps.
5. Decide whether to reuse, extend, introduce a focused abstract class/helper, or keep behavior local. Do not default to concrete duplication merely to avoid abstraction.
6. Explain any decision not to use an apparently relevant existing Core class.
7. Implement a minimal backward-compatible extension where justified.
8. Ensure the feature implementation calls the shared Core API rather than duplicating it.
9. Update `.aistudio/knowledge/`, relevant examples/workflows and `.aistudio/CHANGELOG.md` for structural/reusable changes.
10. Verify code and documentation agree; run relevant Gradle checks.
11. Report changed Core APIs, consumers, documentation updates and verification.

A Core feature is not complete until reusable architectural changes are documented or a specific blocker is reported. This workflow does not change the current deferred status.
